// BEE PROPERTY RWA - Live API Data Provider
// Replaces all INITIAL_* mock data with live API calls via rwaApi
import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import rwaApi, { getAccessToken, clearTokens, getStoredUser, setStoredUser, resolveMediaUrl } from '../services/rwaApi';
import { isContractedRwaAgency } from '../utils/agencyHelpers';
import {
  fetchPropertyBlocksMap,
  resolveAssignedTowersForUser,
  doesRecordMatchTowerAccess,
  doesTowerLabelMatch
} from '../utils/propertyHierarchy';

const RwaContext = createContext();

const STORAGE_KEY_PREFIX = 'BEE_RWA_V2_';

const normalizeAnnouncement = (a = {}) => {
  const prio = String(a.priority || '').trim().toLowerCase();
  const normalizedPriority = (prio === 'urgent' || prio === 'high' || prio === 'critical') ? 'Urgent' : 'Normal';
  const rawStatus = String(a.status || 'Published').trim().toLowerCase();
  const normalizedStatus = rawStatus === 'draft' ? 'Draft' : rawStatus === 'scheduled' ? 'Scheduled' : 'Published';
  const scheduledAt = a.scheduledAt || null;
  return {
    ...a,
    description: a.description || a.message || '',
    message: a.message || a.description || '',
    priority: normalizedPriority,
    status: normalizedStatus,
    scheduledAt,
    publishedDate: (normalizedStatus === 'Scheduled' && scheduledAt)
      ? scheduledAt
      : (a.publishedDate || a.publishedAt || scheduledAt || a.createdAt || new Date().toISOString()),
    pinned: Boolean(a.pinned ?? a.isPinned),
    apartmentScope: a.apartmentScope || a.propertyName || 'All Apartments'
  };
};

const filterCommunityApartments = (properties = [], user = null) => {
  if (!Array.isArray(properties) || properties.length === 0) return [];
  const userPropId = String(user?.propertyId || '').trim();
  const userPropName = String(user?.propertyName || user?.apartmentName || '').trim().toLowerCase();
  const anchor =
    properties.find((p) => (userPropId && String(p.id) === userPropId) || (userPropName && String(p.name || '').trim().toLowerCase() === userPropName)) ||
    properties[0];
  const anchorCity = String(anchor?.city || '').trim().toLowerCase();
  if (!anchorCity) return properties;
  const scoped = properties.filter((p) => String(p?.city || '').trim().toLowerCase() === anchorCity);
  return scoped.length > 0 ? scoped : properties;
};

export const RwaProvider = ({ children }) => {
  const loadStored = (key, fallback) => {
    try {
      const item = localStorage.getItem(STORAGE_KEY_PREFIX + key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  };

  const saveStored = (key, value) => {
    try { localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(value)); } catch { /* ignore */ }
  };

  // ── Auth state ──────────────────────────────────────────────────────────
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAccessToken()));
  const [currentUser, setCurrentUser] = useState(() => getStoredUser() || null);

  // ── UI state ────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState(() => loadStored('TAB', 'dashboard'));
  const [theme, setTheme] = useState(() => loadStored('THEME', 'light'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // ── Live data states (start empty; hydrated after login) ─────────────────
  const [rawApartments, setApartments] = useState([]);
  const [propertyBlocksMap, setPropertyBlocksMap] = useState({});
  const [rawComplaints, setComplaints] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [serviceCategories, setServiceCategories] = useState([]);
  const [issueCategories, setIssueCategories] = useState([]);
  const [dashboardMetrics, setDashboardMetrics] = useState(null);

  // ── Static/unbacked states (no backend endpoint yet) ─────────────────────
  const [rawResidents, setResidents] = useState([]);
  const [registrationRequests, setRegistrationRequests] = useState([]);
  const [flatTenancies, setFlatTenancies] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [financeSummary, setFinanceSummary] = useState(null);
  const [maintenanceDues, setMaintenanceDues] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [rawAnnouncements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userss, setuserss] = useState([]);
  const [councilUsers, setCouncilUsers] = useState([]);
  const [selectedApartment, setSelectedApartment] = useState('');
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(() => Boolean(getAccessToken()));
  const hasInitialLoadRef = useRef(false);

  // Derive per-tower RWA access scope from login payload + RwaCommitteeMembers assignments
  const assignedTowers = useMemo(
    () => resolveAssignedTowersForUser(currentUser, councilUsers),
    [currentUser, councilUsers]
  );
  const isTowerRestricted = assignedTowers.length > 0;

  const apartments = useMemo(() => {
    if (!isTowerRestricted) return rawApartments;
    const allowedIds = new Set(assignedTowers.map((t) => String(t.propertyId || '')).filter(Boolean));
    const allowedNames = new Set(assignedTowers.map((t) => String(t.propertyName || '').trim().toLowerCase()).filter(Boolean));
    const scoped = rawApartments.filter(
      (p) => (p.id && allowedIds.has(String(p.id))) || (p.name && allowedNames.has(String(p.name).trim().toLowerCase()))
    );
    return scoped.length > 0 ? scoped : rawApartments;
  }, [rawApartments, isTowerRestricted, assignedTowers]);

  const effectiveSelectedApartment = useMemo(() => {
    if (!isTowerRestricted || apartments.length === 0) return selectedApartment;
    const existsInScope = apartments.some(
      (p) => p.name === selectedApartment || String(p.id) === String(selectedApartment)
    );
    return existsInScope ? selectedApartment : (apartments[0]?.name || selectedApartment);
  }, [isTowerRestricted, apartments, selectedApartment]);

  const residents = useMemo(() => {
    if (!isTowerRestricted) return rawResidents;
    return rawResidents.filter((r) => doesRecordMatchTowerAccess(r, assignedTowers, { allowUnscoped: false }));
  }, [rawResidents, isTowerRestricted, assignedTowers]);

  const complaints = useMemo(() => {
    if (!isTowerRestricted) return rawComplaints;
    return rawComplaints.filter((c) => doesRecordMatchTowerAccess(c, assignedTowers, { allowUnscoped: false }));
  }, [rawComplaints, isTowerRestricted, assignedTowers]);

  const announcements = useMemo(() => {
    if (!isTowerRestricted) return rawAnnouncements;
    return rawAnnouncements.filter((a) => doesRecordMatchTowerAccess(a, assignedTowers, { allowUnscoped: true }));
  }, [rawAnnouncements, isTowerRestricted, assignedTowers]);

  // ── Toast state ──────────────────────────────────────────────────────────
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(() => {
    const handleCreated201 = (event) => {
      const msg = event?.detail?.message || 'Created successfully (201).';
      showToast(msg, 'success');
    };
    window.addEventListener('bee:created-201', handleCreated201);
    return () => window.removeEventListener('bee:created-201', handleCreated201);
  }, [showToast]);

  // ── Theme persistence ──────────────────────────────────────────────────
  useEffect(() => {
    saveStored('THEME', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    saveStored('TAB', activeTab);
  }, [activeTab]);

  // ── Hydrate data after authentication ─────────────────────────────────
  const liveDataInFlightRef = useRef(false);

  const loadLiveData = useCallback(async () => {
    if (!getAccessToken() || liveDataInFlightRef.current) return;
    liveDataInFlightRef.current = true;
    setIsLoadingData(true);
    try {
      const [
        propsRes,
        complaintsRes,
        maintRes,
        agenciesRes,
        metricsRes,
        residentsRes,
        facilitiesRes,
        bookingsRes,
        announcementsRes,
        notificationsRes,
        duesRes,
        financeRes,
        registrationsRes,
        tenanciesRes,
        governanceRes,
        portalUsersRes,
        categoriesRes,
        issueCatsRes
      ] = await Promise.allSettled([
        rwaApi.getProperties(),
        rwaApi.getServiceRequests(1, 10),
        rwaApi.getMaintenanceRequests({ page: 1, pageSize: 10 }).catch(() => []),
        rwaApi.getAgencies(),
        rwaApi.getDashboardMetrics(),
        rwaApi.getResidents(),
        rwaApi.getFacilities(),
        rwaApi.getBookings(),
        rwaApi.getAnnouncements(undefined, { includeUnpublished: true }),
        rwaApi.getNotifications(),
        rwaApi.getMaintenanceDues(),
        rwaApi.getFinanceSummary(),
        rwaApi.getRegistrationRequests(),
        rwaApi.getFlatTenancies(),
        rwaApi.getGovernanceMembers(),
        rwaApi.getPortalUsers(),
        rwaApi.getServiceCategories(),
        rwaApi.getIssueCategories('Active')
      ]);

      let scopedPropsList = [];
      if (propsRes.status === 'fulfilled' && Array.isArray(propsRes.value)) {
        const scopedProps = filterCommunityApartments(propsRes.value, currentUser || getStoredUser());
        scopedPropsList = scopedProps;
        setApartments(scopedProps);
        if (scopedProps.length > 0) {
          setSelectedApartment((prev) => {
            const existsInScope = scopedProps.some((p) => p.name === prev || String(p.id) === String(prev));
            return existsInScope ? prev : (scopedProps[0]?.name || scopedProps[0]?.id || '');
          });
          fetchPropertyBlocksMap(scopedProps, rwaApi.getPropertyBlocks)
            .then((map) => setPropertyBlocksMap(map))
            .catch(() => {});
        }
      }

      const flatIdToUnit = new Map();
      const allResidentRows = residentsRes?.status === 'fulfilled' && Array.isArray(residentsRes.value) ? residentsRes.value : [];
      allResidentRows.forEach((r) => {
        const fid = r?.flatId ? String(r.flatId).trim() : '';
        const fnum = String(r?.flatNumber || r?.flat || '').trim();
        if (fid && fnum) {
          flatIdToUnit.set(fid, {
            flatNumber: fnum,
            tower: r.blockName || r.tower || '',
            apartment: r.propertyName || r.apartment || ''
          });
        }
      });

      const scopedPropIds = new Set(scopedPropsList.map((p) => String(p.id || '')));
      const scopedPropNames = new Set(scopedPropsList.map((p) => String(p.name || '').trim().toLowerCase()));
      const isAllowedCommunityComplaint = (propId, aptName, hhRaw = '') => {
        if (scopedPropsList.length === 0) return true;
        const pid = String(propId || '').trim();
        const apt = String(aptName || '').trim().toLowerCase();
        if (pid && scopedPropIds.has(pid)) return true;
        if (hhRaw && flatIdToUnit.has(hhRaw)) return true;
        if (!apt || apt === 'community' || apt === 'common area') return true;
        return scopedPropNames.has(apt);
      };

      const sqlByTicket = new Map();
      const sqlRows = maintRes?.status === 'fulfilled' && Array.isArray(maintRes.value) ? maintRes.value : [];
      sqlRows.forEach((m) => {
        if (m?.ticketNumber) sqlByTicket.set(String(m.ticketNumber).toUpperCase(), m);
        if (m?.id) sqlByTicket.set(String(m.id).toUpperCase(), m);
      });

      if (complaintsRes.status === 'fulfilled') {
        const srStatusMap = {
          PENDING: 'Pending',
          PENDING_APPROVAL: 'Pending Approval',
          APPROVED: 'Approved',
          ASSIGNED: 'Assigned',
          IN_PROGRESS: 'In Progress',
          ON_HOLD: 'On Hold',
          RESOLVED: 'Completed',
          COMPLETED: 'Completed',
          CLOSED: 'Closed',
          REJECTED: 'Rejected',
          CANCELLED: 'Cancelled'
        };
        const statusRank = (s = '') => {
          const k = String(s || '').trim().toLowerCase();
          if (k === 'closed') return 5;
          if (k === 'completed' || k === 'resolved') return 4;
          if (k === 'in progress' || k === 'on hold') return 3;
          if (k === 'assigned') return 2;
          return 1;
        };
        const visibleRequests = (complaintsRes.value || []).filter((sr) => {
          const sourceApp = String(sr.source?.application || '').toUpperCase();
          if (sourceApp === 'RESIDENCE') {
            const scope = String(sr.property?.complaintScope || '').toLowerCase();
            if (!(scope.includes('common') || Boolean(sr.approval?.required) || sr.status === 'PENDING_APPROVAL')) {
              return false;
            }
          }
          const hhKey = String(sr.property?.householdId || '').replace(/^flat[-_\s]*/i, '').trim();
          return isAllowedCommunityComplaint(sr.property?.propertyId, sr.property?.apartmentName || sr.apartment, hhKey);
        });
        const seenCaseIds = new Set();
        const normalizedComplaints = visibleRequests.map((sr) => {
          const rawStatus = sr.status || 'PENDING';
          let mappedStatus = srStatusMap[rawStatus] || rawStatus;
          const matchedSql = sr.caseOrderId ? sqlByTicket.get(String(sr.caseOrderId).toUpperCase()) : null;
          if (matchedSql) {
            seenCaseIds.add(String(matchedSql.ticketNumber || '').toUpperCase());
            const sqlMapped =
              String(matchedSql.status || '').toLowerCase() === 'completed'
                ? 'Completed'
                : (matchedSql.status || mappedStatus);
            if (statusRank(sqlMapped) > statusRank(mappedStatus)) {
              mappedStatus = sqlMapped;
            }
          }
          const sourceApp = String(sr.source?.application || '').toUpperCase();
          const normalizedAttachments = (Array.isArray(sr.attachments) ? sr.attachments : []).map((att) => ({
            ...att,
            url: resolveMediaUrl(att?.url || att?.photoUrl || '')
          }));
          const rawFirstPhoto = normalizedAttachments[0]?.url || sr.images?.[0] || sr.photoUrl || '';
          const woTechs = Array.isArray(sr.workOrderIds)
            ? sr.workOrderIds.flatMap((wo) =>
                Array.isArray(wo?.assignmentIds) ? wo.assignmentIds.map((a) => a?.technicianName).filter(Boolean) : []
              )
            : [];
          const sqlTechs = Array.isArray(matchedSql?.assignedPersonnel) ? matchedSql.assignedPersonnel.filter(Boolean) : [];
          const rawHhId = String(sr.property?.householdId || '').replace(/^flat[-_\s]*/i, '').trim();
          const unitByFlatId = rawHhId ? flatIdToUnit.get(rawHhId) : null;
          const resolvedFlatNumber =
            sr.property?.flatNumber ||
            unitByFlatId?.flatNumber ||
            sr.flatNumber ||
            '';
          const rawAptName = String(sr.property?.apartmentName || sr.apartment || '').trim();
          const resolvedApartment =
            (!rawAptName || /^outside area$/i.test(rawAptName)) && unitByFlatId?.apartment
              ? unitByFlatId.apartment
              : (rawAptName || 'Community');
          const resolvedLocation =
            sr.property?.placeName ||
            (/^outside area$/i.test(rawAptName) ? rawAptName : '') ||
            resolvedFlatNumber ||
            sr.location ||
            'Common Area';
          return {
            ...sr,
            id: sr.publicId || sr.id || sr._id,
            caseOrderId: sr.caseOrderId || matchedSql?.ticketNumber || '',
            title: sr.title || sr.classification?.category || 'Service Request',
            category: sr.classification?.category || sr.category || 'Other',
            apartment: resolvedApartment,
            tower: sr.property?.tower || sr.tower || unitByFlatId?.tower || '',
            floor: sr.property?.floor || sr.floor || '',
            flatNumber: resolvedFlatNumber,
            location: resolvedLocation,
            complaintScope: sr.property?.complaintScope || sr.complaintScope || 'Common Area',
            submittedBy: sr.requester?.name || sr.submittedBy || (sourceApp === 'RWA' ? 'RWA Member' : 'Resident'),
            priority: String(sr.priority || '').trim().toLowerCase() === 'urgent' ? 'Urgent' : 'Normal',
            status: mappedStatus,
            assignedAgency: sr.assignedAgency || null,
            assignedAgencyName: sr.assignedAgency?.agencyName || matchedSql?.assignedAgencyName || '',
            assignedTo: sr.assignedTechnician?.name || sr.assignedTo || (sqlTechs.length ? sqlTechs.join(', ') : woTechs.join(', ')) || '',
            requiresApproval: rawStatus === 'PENDING_APPROVAL' || Boolean(sr.approval?.required),
            approvedByRwa: ['APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'COMPLETED', 'CLOSED'].includes(rawStatus),
            photoUrl: resolveMediaUrl(rawFirstPhoto),
            attachments: normalizedAttachments,
            createdAt: sr.createdAt || matchedSql?.createdAt || ''
          };
        });

        sqlRows.forEach((m) => {
          const tKey = String(m?.ticketNumber || '').toUpperCase();
          if (!tKey || seenCaseIds.has(tKey)) return;
          if (!isAllowedCommunityComplaint(m.apartmentId, m.apartmentName)) return;
          const isCommon =
            String(m.blockName || '').toLowerCase().includes('common') ||
            !String(m.flatNumber || '').trim() ||
            /rwa|facility/i.test(String(m.reportedBy || ''));
          if (!isCommon) return;
          const rawSql = String(m.status || 'Reported').trim();
          const lowerSql = rawSql.toLowerCase();
          const mappedSql =
            lowerSql === 'completed' || lowerSql === 'resolved'
              ? 'Completed'
              : lowerSql === 'reported'
                ? 'Approved'
                : rawSql;
          normalizedComplaints.push({
            id: m.ticketNumber || String(m.id),
            caseOrderId: m.ticketNumber || '',
            title: m.title || m.category || 'Maintenance Issue',
            description: m.description || '',
            category: m.category || 'Other',
            apartment: m.apartmentName || 'Community',
            tower: m.blockName || '',
            flatNumber: m.flatNumber || '',
            location: m.locationDescription || m.blockName || 'Common Area',
            complaintScope: 'Common Area',
            submittedBy: m.reportedBy || 'RWA Management',
            priority: m.priority === 'Urgent' ? 'Urgent' : 'Normal',
            status: mappedSql,
            assignedAgencyName: m.assignedAgencyName || '',
            assignedTo: Array.isArray(m.assignedPersonnel) ? m.assignedPersonnel.join(', ') : '',
            requiresApproval: false,
            approvedByRwa: true,
            photoUrl: Array.isArray(m.attachments) && m.attachments[0]?.url ? resolveMediaUrl(m.attachments[0].url) : '',
            attachments: m.attachments || [],
            createdAt: m.createdAt || m.reportedDate || ''
          });
        });

        setComplaints(normalizedComplaints);
      }

      if (agenciesRes.status === 'fulfilled' && Array.isArray(agenciesRes.value)) {
        const detailedAgencies = await Promise.allSettled(
          agenciesRes.value.map((a) => rwaApi.getAgencyById(a.id))
        );
        const hydratedAgencies = agenciesRes.value
          .map((a, idx) => {
            const detail = detailedAgencies[idx]?.status === 'fulfilled' ? detailedAgencies[idx].value : null;
            return detail ? { ...a, ...detail } : a;
          })
          .filter(isContractedRwaAgency);
        setAgencies(hydratedAgencies);
      }

      if (categoriesRes.status === 'fulfilled' && Array.isArray(categoriesRes.value)) {
        const sortedNames = categoriesRes.value
          .slice()
          .sort((a, b) => Number(a.id || 999) - Number(b.id || 999))
          .map((c) => c.name || c.category)
          .filter(Boolean);
        setServiceCategories(sortedNames);
      }

      if (issueCatsRes.status === 'fulfilled' && Array.isArray(issueCatsRes.value)) {
        setIssueCategories(issueCatsRes.value);
      }

      if (metricsRes.status === 'fulfilled' && metricsRes.value) {
        setDashboardMetrics(metricsRes.value);
      }

      if (residentsRes.status === 'fulfilled' && Array.isArray(residentsRes.value)) {
        const scopedIds = new Set(scopedPropsList.map((p) => String(p.id || '')));
        const scopedNames = new Set(scopedPropsList.map((p) => String(p.name || '').trim().toLowerCase()));
        const communityResidents = scopedPropsList.length > 0
          ? residentsRes.value.filter((r) => {
              const pid = String(r.propertyId || '');
              const pName = String(r.propertyName || r.apartment || '').trim().toLowerCase();
              return (pid && scopedIds.has(pid)) || (pName && scopedNames.has(pName));
            })
          : residentsRes.value;

        const normalizedResidents = communityResidents.map((r) => {
          const rawType = String(r.residentType || r.type || '').trim();
          const mappedType = /^owner$/i.test(rawType) ? 'Flat Owner' : (rawType || 'Resident');
          return {
            ...r,
            id: String(r.id || ''),
            propertyId: String(r.propertyId || ''),
            name: r.fullName || r.name || 'Resident',
            apartment: r.propertyName || r.apartment || '',
            tower: r.blockName || r.tower || '',
            blockCode: r.blockCode || '',
            floor: Number(r.floorNumber || r.floor || 1),
            flat: String(r.flatNumber || r.flat || ''),
            type: mappedType,
            rawType,
            phone: r.phone || '',
            email: r.email || '',
            parking: r.parking || '',
            vehicles: r.vehicles || ''
          };
        });
        setResidents(normalizedResidents);
      }
      if (facilitiesRes.status === 'fulfilled' && Array.isArray(facilitiesRes.value)) {
        setFacilities(facilitiesRes.value);
      }
      if (bookingsRes.status === 'fulfilled' && Array.isArray(bookingsRes.value)) {
        setBookings(bookingsRes.value);
      }
      if (announcementsRes.status === 'fulfilled' && Array.isArray(announcementsRes.value)) {
        setAnnouncements(announcementsRes.value.map(normalizeAnnouncement));
      }
      if (notificationsRes.status === 'fulfilled' && Array.isArray(notificationsRes.value)) {
        setNotifications(notificationsRes.value);
      }
      if (duesRes.status === 'fulfilled' && Array.isArray(duesRes.value)) {
        const normalizedDues = duesRes.value.map((d) => ({
          ...d,
          apartment: d.propertyName || d.apartment || '',
          flat: d.flatNumber || d.flat || '',
          billingPeriod: d.billingMonth || d.billingPeriod || '',
          amountDue: Number(d.amount || d.amountDue || 0),
          amountPaid: d.status === 'Paid' ? Number(d.amount || 0) : 0,
          outstanding: d.status === 'Paid' ? 0 : Number(d.amount || 0)
        }));
        setMaintenanceDues(normalizedDues);
        setTransactions(normalizedDues.filter(d => d.paidDate));
      }
      if (financeRes.status === 'fulfilled' && financeRes.value) {
        setFinanceSummary(financeRes.value);
      }
      if (registrationsRes.status === 'fulfilled' && Array.isArray(registrationsRes.value)) {
        setRegistrationRequests(registrationsRes.value);
      }
      if (tenanciesRes.status === 'fulfilled' && Array.isArray(tenanciesRes.value)) {
        setFlatTenancies(tenanciesRes.value);
      }
      const getRoleHierarchyRank = (roleStr = '') => {
        const r = roleStr.trim().toLowerCase();
        if (r === 'president' || r === 'rwa_president' || r === 'rwa president') return 1;
        if (r === 'vice president' || r === 'vice_president' || r === 'vice-president') return 2;
        if (r === 'general secretary' || r === 'secretary') return 3;
        if (r === 'joint secretary') return 4;
        if (r === 'treasurer') return 5;
        if (r === 'joint treasurer') return 6;
        if (r === 'executive committee member' || r === 'executive') return 7;
        if (r === 'managing committee member') return 8;
        if (r === 'committee member') return 9;
        if (r === 'cultural secretary') return 10;
        if (r === 'sports secretary') return 11;
        if (r === 'maintenance secretary') return 12;
        if (r.includes('women')) return 13;
        if (r === 'senior advisor') return 14;
        if (r === 'legal advisor') return 15;
        return 99;
      };

      const rawMembers = [];
      if (propsRes.status === 'fulfilled' && Array.isArray(propsRes.value)) {
        const rwaDetailsList = await Promise.allSettled(
          propsRes.value.map((p) => rwaApi.getPropertyRwa(p.id))
        );
        rwaDetailsList.forEach((res, idx) => {
          if (res.status !== 'fulfilled' || !res.value) return;
          const rwa = res.value;
          const propId = propsRes.value[idx]?.id || '';
          const propName = propsRes.value[idx]?.name || rwa.name || '';
          if (Array.isArray(rwa.committee) && rwa.committee.length > 0) {
            rwa.committee.forEach((cm) => {
              rawMembers.push({
                id: `rwa-cm-${propId || idx}-${cm.id || cm.email || cm.name}`,
                propertyId: cm.propertyId || propId,
                propertyName: cm.propertyName || propName,
                memberId: cm.id || '',
                name: cm.name || '',
                role: cm.role || 'Committee Member',
                phone: cm.phone || '',
                email: cm.email || '',
                image: resolveMediaUrl(cm.imageUrl || cm.image || cm.photoUrl || ''),
                status: cm.status || 'Active',
                membershipStartDate: cm.membershipStartDate || '',
                membershipEndDate: cm.membershipEndDate || '',
                tower: propName,
                blockId: String(cm.blockId || '').trim(),
                blockName: String(cm.blockName || '').trim(),
                assignedBlockId: String(cm.blockId || '').trim(),
                assignedBlockName: String(cm.blockName || '').trim(),
                flat: cm.flat || ''
              });
            });
          } else {
            if (rwa.president) {
              rawMembers.push({
                id: `rwa-pres-${rwa.id || idx}`,
                name: rwa.president,
                role: 'President',
                phone: rwa.contactPhone || '',
                email: rwa.contactEmail || '',
                tower: propName,
                flat: 'RWA Office'
              });
            }
            if (rwa.secretary) {
              rawMembers.push({
                id: `rwa-sec-${rwa.id || idx}`,
                name: rwa.secretary,
                role: 'General Secretary',
                phone: rwa.contactPhone || '',
                email: rwa.contactEmail || '',
                tower: propName,
                flat: 'RWA Office'
              });
            }
            if (rwa.treasurer) {
              rawMembers.push({
                id: `rwa-tres-${rwa.id || idx}`,
                name: rwa.treasurer,
                role: 'Treasurer',
                phone: rwa.contactPhone || '',
                email: rwa.contactEmail || '',
                tower: propName,
                flat: 'RWA Office'
              });
            }
          }
        });
      }

      if (rawMembers.length === 0 && portalUsersRes?.status === 'fulfilled' && Array.isArray(portalUsersRes.value)) {
        portalUsersRes.value.forEach((u) => {
          const titleParts = (u.role || '').split(' - ');
          rawMembers.push({
            ...u,
            id: `user-${u.id || u.email || u.name}`,
            name: u.name || '',
            role: titleParts.length > 1 ? titleParts[1] : (u.role || 'Committee Member'),
            phone: u.phone || '',
            email: u.email || '',
            tower: titleParts.length > 1 ? titleParts[0] : '',
            flat: ''
          });
        });
      }

      const seenKeys = new Set();
      const mergedCouncilUsers = rawMembers
        .filter((m) => m.name && m.name.trim())
        .sort((a, b) => getRoleHierarchyRank(a.role) - getRoleHierarchyRank(b.role))
        .filter((m) => {
          const key = `${(m.tower || '').toLowerCase()}|${(m.email || m.name).toLowerCase()}|${(m.role || '').toLowerCase()}`;
          if (seenKeys.has(key)) return false;
          seenKeys.add(key);
          return true;
        });

      setCouncilUsers(mergedCouncilUsers);
    } catch (err) {
      showToast(err?.message || 'Failed to load workspace data.', 'error');
    } finally {
      liveDataInFlightRef.current = false;
      hasInitialLoadRef.current = true;
      setIsInitialLoading(false);
      setIsLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      loadLiveData();
      const timer = setInterval(() => {
        if (typeof document === 'undefined' || !document.hidden) {
          loadLiveData();
        }
      }, 12000);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [isAuthenticated, loadLiveData]);

  // ── Listen for auth expired ───────────────────────────────────────────
  useEffect(() => {
    const handleExpired = () => {
      setIsAuthenticated(false);
      setCurrentUser(null);
    };
    window.addEventListener('bee:auth-expired', handleExpired);
    return () => window.removeEventListener('bee:auth-expired', handleExpired);
  }, []);

  // ── Auth handlers ─────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    try {
      const data = await rwaApi.login(email, password);
      const user = data?.user || null;
      if (user) {
        setStoredUser(user);
        setCurrentUser(user);
      }
      if (!hasInitialLoadRef.current) {
        setIsInitialLoading(true);
      }
      setIsAuthenticated(true);
      return { success: true };
    } catch (err) {
      return { success: false, error: err?.message || 'Invalid credentials.' };
    }
  }, []);

  const logout = useCallback(async () => {
    await rwaApi.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setApartments([]);
    setComplaints([]);
    setAgencies([]);
    setDashboardMetrics(null);
  }, []);

  // ── Complaint / Service-request CRUD ──────────────────────────────────
  const addComplaint = useCallback(async (complaintData) => {
    try {
      const result = await rwaApi.createComplaint(complaintData);
      await loadLiveData();
      showToast('Complaint successful.');
      return { success: true, data: result };
    } catch (err) {
      showToast(err?.message || 'Failed to submit complaint.', 'error');
      return { success: false, error: err?.message };
    }
  }, [loadLiveData, showToast]);

  const updateComplaintStatus = useCallback(async (complaintId, newStatus, note = '') => {
    try {
      const normalized = String(newStatus || '').trim().toLowerCase();
      const matched = complaints.find((c) => c.id === complaintId || c.publicId === complaintId || c.caseOrderId === complaintId);
      const caseKey = matched?.caseOrderId || (/^(CO-|MNT-)/i.test(String(complaintId || '')) ? complaintId : '');

      if (normalized === 'approved' || normalized === 'assigned') {
        await rwaApi.approveServiceRequest(complaintId, { reason: note || 'Approved by RWA' });
      } else if (normalized === 'rejected') {
        await rwaApi.rejectServiceRequest(complaintId, { reason: note || 'Rejected by RWA' });
      } else if (normalized === 'resolved' || normalized === 'completed') {
        await rwaApi.resolveServiceRequest(complaintId, { note });
      } else if (normalized === 'reopened' || normalized === 'in progress') {
        if (String(complaintId).startsWith('SR-') || matched?.publicId) {
          await rwaApi.reopenServiceRequest(matched?.publicId || complaintId, { reason: note || 'Reopened by RWA for follow-up' });
        }
        if (caseKey) {
          await rwaApi.updateMaintenanceStatus(caseKey, 'In Progress').catch(() => {});
        }
      } else if (normalized === 'closed') {
        if (String(complaintId).startsWith('SR-') || matched?.publicId) {
          await rwaApi.closeServiceRequest(matched?.publicId || complaintId, { note });
        }
        if (caseKey) {
          await rwaApi.updateMaintenanceStatus(caseKey, 'Closed').catch(() => {});
        }
        if (!matched || String(matched.complaintScope || '').toLowerCase().includes('common')) {
          rwaApi.createNotification({
            title: 'Thank You! Common Area Request Completed',
            message: `Thank you! Your common area request (${complaintId}) has been completed.`,
            notificationType: 'maintenance',
            targetPortal: 'Resident',
            referenceId: complaintId
          }).catch(() => {});
        }
      }
      await loadLiveData();
      showToast(
        normalized === 'approved'
          ? 'Approved and released to Estate Agency portal.'
          : normalized === 'closed'
            ? 'Request verified and closed.'
            : normalized === 'reopened'
              ? 'Request reopened and returned to technician.'
              : 'Complaint status updated.'
      );
      return { success: true };
    } catch (err) {
      showToast(err?.message || 'Failed to update complaint.', 'error');
      return { success: false };
    }
  }, [complaints, loadLiveData, showToast]);

  // ── SQL-backed module actions ─────────────────────────────────────────
  const addAnnouncement = useCallback(async (data) => {
    try {
      const matchedApt = (apartments || []).find(
        (a) => a.name && data.apartmentScope && a.name.toLowerCase() === String(data.apartmentScope).toLowerCase()
      );
      const resolvedPropertyId = data.apartmentScope === 'All Apartments'
        ? null
        : (data.propertyId || matchedApt?.id || null);

      const created = await rwaApi.createAnnouncement({
        propertyId: resolvedPropertyId,
        title: data.title,
        message: data.message || data.description || data.content || '',
        category: data.category || 'General',
        priority: data.priority || 'Normal',
        targetAudience: data.targetAudience || 'All Residents',
        publishedBy: currentUser?.name || 'RWA Member',
        isPinned: Boolean(data.isPinned ?? data.pinned),
        status: data.status || 'Published',
        scheduledAt: data.scheduledAt || null
      });
      const normalized = normalizeAnnouncement(created);
      setAnnouncements(prev => [normalized, ...prev]);
      const toastMsg = normalized.status === 'Scheduled'
        ? 'Announcement scheduled for future delivery.'
        : normalized.status === 'Draft'
          ? 'Announcement saved as draft.'
          : 'Announcement published to residents.';
      showToast(toastMsg);
      return normalized;
    } catch (err) {
      showToast(err?.message || 'Failed to publish announcement.', 'error');
      return null;
    }
  }, [apartments, currentUser, showToast]);

  const publishAnnouncementNow = useCallback(async (id) => {
    try {
      const updated = await rwaApi.publishAnnouncementNow(id);
      const normalized = normalizeAnnouncement(updated);
      setAnnouncements(prev => prev.map(a => (String(a.id) === String(id) ? normalized : a)));
      showToast('Announcement published to residents.');
      return normalized;
    } catch (err) {
      showToast(err?.message || 'Failed to publish announcement.', 'error');
      return null;
    }
  }, [showToast]);

  const deleteAnnouncement = useCallback(async (id) => {
    try {
      await rwaApi.deleteAnnouncement(id);
      setAnnouncements(prev => prev.filter(a => String(a.id) !== String(id)));
      showToast('Announcement deleted.');
      return true;
    } catch (err) {
      showToast(err?.message || 'Failed to delete announcement.', 'error');
      return false;
    }
  }, [showToast]);

  const addRegistrationRequest = useCallback(async (data) => {
    try {
      const locationNote = [data.tower ? `Tower: ${data.tower}` : '', data.floor ? `Floor: ${data.floor}` : ''].filter(Boolean).join(', ');
      const mergedNotes = [locationNote, data.notes || data.remarks].filter(Boolean).join(' • ') || null;
      const created = await rwaApi.createRegistrationRequest(data.propertyId || apartments[0]?.id, {
        flatNumber: data.flatNumber || data.flat || '',
        fullName: data.fullName || data.name || '',
        residentType: data.residentType || 'Tenant',
        phone: data.phone || '',
        email: data.email || null,
        notes: mergedNotes
      });
      setRegistrationRequests(prev => [created, ...prev]);
      showToast('Registration request submitted.');
      return created?.id;
    } catch (err) {
      showToast(err?.message || 'Failed to submit registration request.', 'error');
      return null;
    }
  }, [apartments, showToast]);

  const updateRegistrationRequest = useCallback(async (id, updates) => {
    try {
      await rwaApi.reviewRegistrationRequest(id, {
        status: updates.status || 'Approved',
        reviewedBy: currentUser?.name || 'RWA Admin',
        notes: updates.notes || null
      });
      setRegistrationRequests(prev =>
        prev.map(r => r.id === id ? { ...r, ...updates } : r)
      );
      showToast('Registration request updated.');
    } catch (err) {
      showToast(err?.message || 'Failed to update registration request.', 'error');
    }
  }, [currentUser, showToast]);

  const approveRequest = useCallback((id, notes) => {
    return updateRegistrationRequest(id, { status: 'Approved', notes });
  }, [updateRegistrationRequest]);

  const rejectRequest = useCallback((id, notes) => {
    return updateRegistrationRequest(id, { status: 'Rejected', notes });
  }, [updateRegistrationRequest]);

  const reviewFlatTenancy = useCallback(async (tenancyId, status, reviewNotes) => {
    try {
      await rwaApi.reviewFlatTenancy(tenancyId, {
        status,
        reviewedBy: currentUser?.name || 'RWA President',
        reviewNotes: reviewNotes || null
      });
      await loadLiveData();
      showToast(
        status === 'Approved'
          ? 'Tenant approved! Flat temporary ownership and all requests moved to the tenant.'
          : 'Tenant request rejected.'
      );
      return { success: true };
    } catch (err) {
      showToast(err?.message || 'Failed to review tenant request.', 'error');
      return { success: false };
    }
  }, [currentUser, loadLiveData, showToast]);

  const updateFacility = useCallback((id, updates) => {
    setFacilities(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  }, []);

  const addBooking = useCallback(async (data) => {
    try {
      const created = await rwaApi.createBooking({
        amenityId: data.amenityId || data.facilityId || facilities[0]?.id || '1',
        propertyId: data.propertyId || apartments[0]?.id || null,
        flatNumber: data.flatNumber || data.flat || null,
        residentName: data.residentName || currentUser?.name || 'Resident',
        residentPhone: data.residentPhone || null,
        bookingDate: data.bookingDate || data.date || new Date().toISOString().slice(0, 10),
        timeSlot: data.timeSlot || '09:00 - 11:00',
        purpose: data.purpose || '',
        status: data.status || 'Pending'
      });
      setBookings(prev => [created, ...prev]);
      showToast('Booking created.');
      return created;
    } catch (err) {
      showToast(err?.message || 'Failed to create booking.', 'error');
      return null;
    }
  }, [apartments, currentUser, facilities, showToast]);

  const updateBooking = useCallback(async (id, updates) => {
    try {
      const existing = bookings.find((b) => String(b.id) === String(id));
      const payload = existing ? { ...existing, ...updates } : updates;
      const updated = await rwaApi.updateBooking(id, payload);
      setBookings(prev => prev.map(b => String(b.id) === String(id) ? { ...b, ...(updated || updates) } : b));
      showToast(updates?.status ? `Event request ${updates.status.toLowerCase()}.` : 'Booking updated.');
      return updated || updates;
    } catch (err) {
      showToast(err?.message || 'Failed to update booking.', 'error');
      return null;
    }
  }, [bookings, showToast]);

  const cancelBooking = useCallback(async (id) => {
    return updateBooking(id, { status: 'Cancelled' });
  }, [updateBooking]);

  const recordMaintenancePayment = useCallback(async (dueId, amount, paymentMethod = 'UPI') => {
    try {
      await rwaApi.payMaintenanceDue(dueId, { paymentMethod });
      const nowIso = new Date().toISOString();
      setMaintenanceDues(prev =>
        prev.map(d => d.id === dueId
          ? { ...d, status: 'Paid', amountPaid: d.amountDue || amount, outstanding: 0, paidDate: nowIso, paymentMethod }
          : d)
      );
      showToast('Maintenance payment recorded in SQL.');
    } catch (err) {
      showToast(err?.message || 'Failed to record payment.', 'error');
    }
  }, [showToast]);

  const submitComplaint = addComplaint;
  const updateAgencyStatus = useCallback((agencyId, status) => {
    setAgencies(prev => prev.map(a => a.id === agencyId ? { ...a, agreementStatus: status } : a));
  }, []);

  const ACTIVE_ROLE_OCCUPIED_MESSAGE = 'This role is currently occupied by an active member.';

  const validateActiveRoleAgainstDb = useCallback(async (propertyId, role, status = 'Active', excludeMemberId = null, blockIdOrName = '') => {
    const normalizedStatus = String(status || 'Active').trim().toLowerCase();
    const normalizedRole = String(role || '').trim().toLowerCase();
    if (normalizedStatus === 'inactive' || !normalizedRole || !propertyId) return;

    const rwa = await rwaApi.getPropertyRwa(propertyId);
    const committee = Array.isArray(rwa?.committee) ? rwa.committee : [];
    const targetBlk = String(blockIdOrName || '').trim();
    const conflict = committee.some((cm) => {
      const sameMember = excludeMemberId && String(cm?.id || '').trim() === String(excludeMemberId).trim();
      if (sameMember) return false;
      const cmActive = String(cm?.status || 'Active').trim().toLowerCase() !== 'inactive';
      const cmRole = String(cm?.role || '').trim().toLowerCase();
      if (!cmActive || cmRole !== normalizedRole) return false;
      const cmBlk = String(cm?.blockId || cm?.blockName || '').trim();
      if (!targetBlk && !cmBlk) return true;
      return Boolean(targetBlk && cmBlk && (cmBlk === targetBlk || doesTowerLabelMatch(cmBlk, targetBlk)));
    });

    if (conflict) {
      throw new Error(ACTIVE_ROLE_OCCUPIED_MESSAGE);
    }
  }, []);

  const addCouncilUser = useCallback(async (userData) => {
    try {
      const targetApt = apartments.find((a) => a.name === userData.tower) || apartments[0];
      const targetPropertyId = userData.propertyId || targetApt?.id;
      if (!targetPropertyId) {
        throw new Error('Apartment property ID not found.');
      }

      const targetBlkKey = userData.blockId || userData.blockName || '';
      await validateActiveRoleAgainstDb(targetPropertyId, userData.role, userData.status || 'Active', null, targetBlkKey);

      const saved = await rwaApi.addRwaCommitteeMember(targetPropertyId, {
        name: userData.name,
        role: userData.role,
        flat: userData.flat || '',
        phone: userData.phone || '',
        email: userData.email || '',
        imageUrl: userData.image || null,
        blockId: userData.blockId || null,
        blockName: userData.blockName || null,
        status: userData.status || 'Active',
        membershipStartDate: userData.membershipStartDate || new Date().toISOString().slice(0, 10),
        membershipEndDate: userData.membershipEndDate || null
      });

      const memberId = saved?.id || `${Date.now()}`;
      const normalized = {
        ...userData,
        id: `rwa-cm-${targetPropertyId}-${memberId}`,
        propertyId: saved?.propertyId || targetPropertyId,
        memberId,
        name: saved?.name || userData.name,
        role: saved?.role || userData.role,
        phone: saved?.phone || userData.phone || '',
        email: saved?.email || userData.email || '',
        image: resolveMediaUrl(saved?.imageUrl || userData.image || ''),
        status: saved?.status || userData.status || 'Active',
        membershipStartDate: saved?.membershipStartDate || userData.membershipStartDate || new Date().toISOString().slice(0, 10),
        membershipEndDate: saved?.membershipEndDate || userData.membershipEndDate || '',
        tower: targetApt?.name || userData.tower || '',
        blockId: String(saved?.blockId ?? userData.blockId ?? ''),
        blockName: String(saved?.blockName ?? userData.blockName ?? ''),
        assignedBlockId: String(saved?.blockId ?? userData.blockId ?? ''),
        assignedBlockName: String(saved?.blockName ?? userData.blockName ?? ''),
        flat: saved?.flat || userData.flat || ''
      };
      setCouncilUsers(prev => [normalized, ...prev]);
      showToast('Committee member saved to SQL.');
      return normalized;
    } catch (err) {
      const msg = err?.message || 'Failed to add committee member.';
      showToast(msg, 'error');
      throw err;
    }
  }, [apartments, showToast, validateActiveRoleAgainstDb]);

  const updateCouncilUser = useCallback(async (id, updates) => {
    try {
      const existing = councilUsers.find((u) => u.id === id);
      const targetApt = apartments.find((a) => a.name === (updates.tower || existing?.tower)) || apartments[0];
      const targetPropertyId = updates.propertyId || existing?.propertyId || targetApt?.id;
      const targetMemberId = updates.memberId || existing?.memberId || String(id).split('-').pop();

      const targetBlkKey = (updates.blockId ?? existing?.blockId ?? '') || (updates.blockName ?? existing?.blockName ?? '');
      await validateActiveRoleAgainstDb(
        targetPropertyId,
        updates.role ?? existing?.role,
        updates.status || 'Active',
        targetMemberId,
        targetBlkKey
      );

      const saved = await rwaApi.updateRwaCommitteeMember(targetPropertyId, targetMemberId, {
        name: updates.name,
        role: updates.role,
        flat: updates.flat || '',
        phone: updates.phone || '',
        email: updates.email || '',
        imageUrl: updates.image || null,
        blockId: updates.blockId ?? existing?.blockId ?? null,
        blockName: updates.blockName ?? existing?.blockName ?? null,
        status: updates.status || 'Active',
        membershipStartDate: updates.membershipStartDate || null,
        membershipEndDate: updates.status === 'Inactive' ? (updates.membershipEndDate || new Date().toISOString().slice(0, 10)) : null
      });

      const resolvedImage = resolveMediaUrl(saved?.imageUrl ?? updates.image ?? '');
      setCouncilUsers(prev => prev.map(u => u.id === id ? {
        ...u,
        ...updates,
        propertyId: saved?.propertyId || targetPropertyId,
        memberId: saved?.id || targetMemberId,
        name: saved?.name ?? updates.name,
        role: saved?.role ?? updates.role,
        phone: saved?.phone ?? updates.phone,
        email: saved?.email ?? updates.email,
        flat: saved?.flat ?? updates.flat,
        blockId: String(saved?.blockId ?? updates.blockId ?? u.blockId ?? ''),
        blockName: String(saved?.blockName ?? updates.blockName ?? u.blockName ?? ''),
        assignedBlockId: String(saved?.blockId ?? updates.blockId ?? u.assignedBlockId ?? ''),
        assignedBlockName: String(saved?.blockName ?? updates.blockName ?? u.assignedBlockName ?? ''),
        image: resolvedImage,
        status: saved?.status ?? updates.status ?? 'Active',
        membershipStartDate: saved?.membershipStartDate ?? updates.membershipStartDate ?? '',
        membershipEndDate: saved?.membershipEndDate ?? (updates.status === 'Inactive' ? updates.membershipEndDate : '')
      } : u));
      showToast('Committee member updated in SQL.');
      return true;
    } catch (err) {
      const msg = err?.message || 'Failed to update committee member.';
      showToast(msg, 'error');
      throw err;
    }
  }, [apartments, councilUsers, showToast, validateActiveRoleAgainstDb]);

  const deleteCouncilUser = useCallback(async (id) => {
    try {
      await rwaApi.deleteGovernanceMember(id);
      setCouncilUsers(prev => prev.filter(u => u.id !== id));
      showToast('Committee member removed from SQL.');
    } catch (err) {
      showToast(err?.message || 'Failed to remove committee member.', 'error');
    }
  }, [showToast]);

  // Role/permission helpers (from currentUser)
  const currentRoleKey = (currentUser?.role || '').toLowerCase().replace(/^rwa_/, '') || 'president';
  const fallbackInitials = (currentUser?.name || currentUser?.email || 'RM').trim().slice(0, 2).toUpperCase();
  const currentRole = {
    id: currentUser?.id || 'usr-rwa',
    roleKey: currentRoleKey,
    roleTitle: currentUser?.role || 'RWA Member',
    name: currentUser?.name || currentUser?.email || 'RWA Member',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    avatar: currentUser?.avatar || fallbackInitials,
    permissions: ['manage_complaints', 'view_reports', 'view_directory']
  };

  const contextValue = {
    // Auth
    isAuthenticated,
    currentUser,
    currentRole,
    currentRoleKey,
    login,
    logout,
    // Data
    apartments,
    assignedTowers,
    isTowerRestricted,
    propertyBlocksMap,
    setPropertyBlocksMap,
    selectedApartment: effectiveSelectedApartment,
    setSelectedApartment,
    complaints,
    agencies,
    serviceCategories,
    issueCategories,
    dashboardMetrics,
    isLoadingData,
    isInitialLoading,
    // Unbacked modules (empty stubs)
    residents, setResidents,
    registrationRequests,
    addRegistrationRequest,
    submitRegistration: addRegistrationRequest,
    updateRegistrationRequest,
    approveRequest,
    rejectRequest,
    flatTenancies,
    reviewFlatTenancy,
    facilities, setFacilities, updateFacility,
    bookings, addBooking, updateBooking, cancelBooking,
    financeSummary, setFinanceSummary,
    maintenanceDues, setMaintenanceDues, recordMaintenancePayment,
    transactions, setTransactions,
    announcements, addAnnouncement, publishAnnouncement: addAnnouncement, publishAnnouncementNow, deleteAnnouncement,
    notifications, setNotifications,
    userss, setuserss,
    councilUsers, setCouncilUsers,
    addCouncilUser,
    updateCouncilUser,
    deleteCouncilUser,
    // Complaint & Agency actions
    addComplaint,
    submitComplaint,
    updateComplaintStatus,
    setComplaints,
    updateAgencyStatus,
    // Reload
    loadLiveData,
    // UI
    activeTab,
    setActiveTab,
    theme,
    setTheme,
    toggleTheme,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    toast,
    showToast,
    // Legacy compat
    setIsAuthenticated
  };

  return (
    <RwaContext.Provider value={contextValue}>
      {children}
    </RwaContext.Provider>
  );
};

export const useRwa = () => {
  const ctx = useContext(RwaContext);
  if (!ctx) throw new Error('useRwa must be used within RwaProvider');
  return ctx;
};

export default RwaContext;
