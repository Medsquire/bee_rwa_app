// BEE PROPERTY RWA - Live API Data Provider
// Replaces all INITIAL_* mock data with live API calls via rwaApi
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import rwaApi, { getAccessToken, clearTokens, getStoredUser, setStoredUser } from '../services/rwaApi';

const RwaContext = createContext();

const STORAGE_KEY_PREFIX = 'BEE_RWA_V2_';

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
  const [apartments, setApartments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [dashboardMetrics, setDashboardMetrics] = useState(null);

  // ── Static/unbacked states (no backend endpoint yet) ─────────────────────
  const [residents, setResidents] = useState([]);
  const [registrationRequests, setRegistrationRequests] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [financeSummary, setFinanceSummary] = useState(null);
  const [maintenanceDues, setMaintenanceDues] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userss, setuserss] = useState([]);
  const [councilUsers, setCouncilUsers] = useState([]);
  const [selectedApartment, setSelectedApartment] = useState('');
  const [isLoadingData, setIsLoadingData] = useState(false);

  // ── Toast state ──────────────────────────────────────────────────────────
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => setToast(null), 4500);
  }, []);

  // ── Theme persistence ──────────────────────────────────────────────────
  useEffect(() => {
    saveStored('THEME', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    saveStored('TAB', activeTab);
  }, [activeTab]);

  // ── Hydrate data after authentication ─────────────────────────────────
  const loadLiveData = useCallback(async () => {
    if (!getAccessToken()) return;
    setIsLoadingData(true);
    try {
      const [
        propsRes,
        complaintsRes,
        agenciesRes,
        metricsRes,
        residentsRes,
        facilitiesRes,
        bookingsRes,
        announcementsRes,
        notificationsRes,
        duesRes,
        financeRes,
        registrationsRes
      ] = await Promise.allSettled([
        rwaApi.getProperties(),
        rwaApi.getServiceRequests(),
        rwaApi.getAgencies(),
        rwaApi.getDashboardMetrics(),
        rwaApi.getResidents(),
        rwaApi.getFacilities(),
        rwaApi.getBookings(),
        rwaApi.getAnnouncements(),
        rwaApi.getNotifications(),
        rwaApi.getMaintenanceDues(),
        rwaApi.getFinanceSummary(),
        rwaApi.getRegistrationRequests()
      ]);

      if (propsRes.status === 'fulfilled' && Array.isArray(propsRes.value)) {
        setApartments(propsRes.value);
        if (propsRes.value.length > 0 && !selectedApartment) {
          setSelectedApartment(propsRes.value[0]?.name || propsRes.value[0]?.id || '');
        }
      }

      if (complaintsRes.status === 'fulfilled') {
        setComplaints(complaintsRes.value || []);
      }

      if (agenciesRes.status === 'fulfilled' && Array.isArray(agenciesRes.value)) {
        setAgencies(agenciesRes.value);
      }

      if (metricsRes.status === 'fulfilled' && metricsRes.value) {
        setDashboardMetrics(metricsRes.value);
      }

      if (residentsRes.status === 'fulfilled' && Array.isArray(residentsRes.value)) {
        setResidents(residentsRes.value);
      }
      if (facilitiesRes.status === 'fulfilled' && Array.isArray(facilitiesRes.value)) {
        setFacilities(facilitiesRes.value);
      }
      if (bookingsRes.status === 'fulfilled' && Array.isArray(bookingsRes.value)) {
        setBookings(bookingsRes.value);
      }
      if (announcementsRes.status === 'fulfilled' && Array.isArray(announcementsRes.value)) {
        setAnnouncements(announcementsRes.value);
      }
      if (notificationsRes.status === 'fulfilled' && Array.isArray(notificationsRes.value)) {
        setNotifications(notificationsRes.value);
      }
      if (duesRes.status === 'fulfilled' && Array.isArray(duesRes.value)) {
        setMaintenanceDues(duesRes.value);
        setTransactions(duesRes.value.filter(d => d.paidDate));
      }
      if (financeRes.status === 'fulfilled' && financeRes.value) {
        setFinanceSummary(financeRes.value);
      }
      if (registrationsRes.status === 'fulfilled' && Array.isArray(registrationsRes.value)) {
        setRegistrationRequests(registrationsRes.value);
      }
    } catch (err) {
      showToast(err?.message || 'Failed to load workspace data.', 'error');
    } finally {
      setIsLoadingData(false);
    }
  }, [selectedApartment, showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      loadLiveData();
    }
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
      showToast('Complaint submitted successfully.');
      return { success: true, data: result };
    } catch (err) {
      showToast(err?.message || 'Failed to submit complaint.', 'error');
      return { success: false, error: err?.message };
    }
  }, [loadLiveData, showToast]);

  const updateComplaintStatus = useCallback(async (complaintId, newStatus, note = '') => {
    try {
      if (newStatus === 'Resolved') {
        await rwaApi.resolveServiceRequest(complaintId, { note });
      } else if (newStatus === 'Closed') {
        await rwaApi.closeServiceRequest(complaintId, { note });
      }
      await loadLiveData();
      showToast('Complaint status updated.');
      return { success: true };
    } catch (err) {
      showToast(err?.message || 'Failed to update complaint.', 'error');
      return { success: false };
    }
  }, [loadLiveData, showToast]);

  // ── SQL-backed module actions ─────────────────────────────────────────
  const addAnnouncement = useCallback(async (data) => {
    try {
      const created = await rwaApi.createAnnouncement({
        propertyId: data.propertyId || apartments[0]?.id || null,
        title: data.title,
        message: data.message || data.content || '',
        category: data.category || 'General',
        priority: data.priority || 'Normal',
        targetAudience: data.targetAudience || 'All',
        publishedBy: currentUser?.name || 'RWA President',
        isPinned: Boolean(data.isPinned)
      });
      setAnnouncements(prev => [created, ...prev]);
      showToast('Announcement published.');
      return created;
    } catch (err) {
      showToast(err?.message || 'Failed to publish announcement.', 'error');
      return null;
    }
  }, [apartments, currentUser, showToast]);

  const addRegistrationRequest = useCallback(async (data) => {
    try {
      const created = await rwaApi.createRegistrationRequest(data.propertyId || apartments[0]?.id, {
        flatNumber: data.flatNumber || data.flat || '',
        fullName: data.fullName || data.name || '',
        residentType: data.residentType || 'Tenant',
        phone: data.phone || '',
        email: data.email || null,
        notes: data.notes || null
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
      const updated = await rwaApi.updateBooking(id, updates);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, ...(updated || updates) } : b));
      showToast('Booking updated.');
    } catch (err) {
      showToast(err?.message || 'Failed to update booking.', 'error');
    }
  }, [showToast]);

  // Role/permission helpers (from currentUser)
  const currentRoleKey = currentUser?.role?.toLowerCase() || 'president';
  const currentRole = {
    id: currentUser?.id || 'usr-rwa',
    roleKey: currentRoleKey,
    roleTitle: currentUser?.role || 'RWA Member',
    name: currentUser?.name || currentUser?.email || 'RWA Member',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    avatar: currentUser?.avatar || (currentUser?.name || 'RM').slice(0, 2).toUpperCase(),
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
    selectedApartment,
    setSelectedApartment,
    complaints,
    agencies,
    dashboardMetrics,
    isLoadingData,
    // Unbacked modules (empty stubs)
    residents, setResidents,
    registrationRequests,
    addRegistrationRequest,
    submitRegistration: addRegistrationRequest,
    updateRegistrationRequest,
    facilities, setFacilities, updateFacility,
    bookings, addBooking, updateBooking,
    financeSummary, setFinanceSummary,
    maintenanceDues, setMaintenanceDues,
    transactions, setTransactions,
    announcements, addAnnouncement,
    notifications, setNotifications,
    userss, setuserss,
    councilUsers, setCouncilUsers,
    // Complaint actions
    addComplaint,
    updateComplaintStatus,
    setComplaints,
    // Reload
    loadLiveData,
    // UI
    activeTab,
    setActiveTab,
    theme,
    setTheme,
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
