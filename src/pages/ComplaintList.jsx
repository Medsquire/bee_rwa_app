import React, { useEffect, useState } from 'react';
import { useRwa } from '../context/RwaContext';
import { ComplaintDetailsModal, ComplaintTrackingModal, SAMPLE_ISSUE_PHOTOS, isComplaintApproved } from './ComplaintDetailsModal';
import { StatCard } from '../components/CommonUI';
import { ServiceCategoriesDropdown, doesCategoryMatchSelection } from '../components/ServiceCategoriesDropdown';
import { doesTowerLabelMatch, filterComplaintsByScope } from '../utils/propertyHierarchy';
import { getCategoryPlaceholderPhoto } from '../utils/categoryPhotos';
import { 
  AlertTriangle, 
  PlusCircle, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  RefreshCw, 
  Wrench, 
  User, 
  MapPin, 
  ChevronLeft,
  ChevronRight, 
  Layers, 
  Droplets, 
  Zap, 
  Dumbbell, 
  Trees, 
  Sparkles, 
  ShieldAlert,
  Building2,
  CalendarCheck,
  PartyPopper,
  Crosshair
} from 'lucide-react';

export const getNormalizedComplaintStatus = (statusOrCmp) => {
  const raw = typeof statusOrCmp === 'string' ? statusOrCmp : statusOrCmp?.status;
  const norm = String(raw || '').trim().toLowerCase().replace(/_/g, ' ');
  if (norm === 'rejected') return 'Rejected';
  if (norm === 'closed') return 'Closed';
  if (norm === 'resolved' || norm === 'completed') return 'Completed';
  if (norm === 'on hold' || norm === 'hold') return 'On Hold';
  if (norm === 'in progress') return 'In Progress';
  if (norm === 'assigned') return 'Assigned';
  if (norm === 'approved') return 'Approved';
  return isComplaintApproved(statusOrCmp) ? 'Approved' : 'Pending Approval';
};

export const ComplaintList = () => {
  const { 
    complaints, 
    serviceCategories = [],
    selectedApartment, 
    setSelectedApartment, 
    apartments,
    assignedTowers = [],
    isTowerRestricted = false,
    setActiveTab 
  } = useRwa();

  const ITEMS_PER_PAGE = 10;
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedScope, setSelectedScope] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [trackingComplaint, setTrackingComplaint] = useState(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, priorityFilter, selectedCategories, selectedScope, selectedApartment]);

  const getCategoryShort = (cat) => {
    if (!cat) return '';
    const map = {
      'Lift / Elevator Maintenance': 'Lifts',
      'Water & Pump Maintenance': 'Water & Pump',
      'Generator / DG Set': 'Generator',
      'STP / WTP Maintenance': 'STP / WTP',
      'Fire Safety Systems': 'Fire Safety',
      'Security & CCTV': 'Security',
      'Parking Management': 'Parking',
      'Swimming Pool Maintenance': 'Pool',
      'Gym & Clubhouse Maintenance': 'Gym & Club',
      'Garden & Landscaping': 'Garden',
      'Waste Management': 'Waste',
      'Street Lights': 'Street Lights',
      'Community Events': 'Events',
      'Staff Management': 'Staff',
      'Common Area Cleaning': 'Cleaning',
      'Other RWA Issues': 'Other RWA',
      'Housekeeping and Cleaning': 'Cleaning',
      'Security Services': 'Security',
      'Facility Management': 'Facility',
      'Electrical Maintenance': 'Electrical',
      'HVAC / Air Conditioning': 'HVAC / AC',
      'Fire Safety and Fire Protection Systems': 'Fire Safety',
      'DG Set / Generator Maintenance': 'Generator',
      'STP / WTP / Water Treatment': 'Water / STP',
      'Landscaping and Gardening': 'Gardening',
      'Civil Works and Carpentry': 'Civil',
      'Painting and Waterproofing': 'Painting',
      'IT, Networking and CCTV': 'IT / CCTV',
      'Access Control and Intercom': 'Intercom',
      'Gym / Clubhouse Equipment Maintenance': 'Gym / Club',
      'Moving and Relocation': 'Relocation',
      'Property Leasing / Real Estate Services': 'Leasing',
      'Lift / Elevator': 'Lifts',
      'Water Supply': 'Water',
      'Electricity and Lighting': 'Power',
      'Park and Garden': 'Parks',
      'Gym Equipment': 'Gym',
      'Cleanliness': 'Cleaning',
      'Function Hall': 'Hall',
      'Function Haul': 'Hall',
      'function haul': 'Hall'
    };
    return map[cat] || cat;
  };

  const getComplaintScope = (cmp) => {
    const loc = (cmp.location || '').toLowerCase();
    const sub = (cmp.submittedBy || '').toLowerCase();
    const apt = (cmp.apartment || '').toLowerCase();

    if (cmp.tower) {
      if (cmp.tower.includes('1')) return 'Golden Tower 1';
      if (cmp.tower.includes('2')) return 'Golden Tower 2';
      if (cmp.tower.includes('3')) return 'Golden Tower 3';
      return 'Common Area';
    }

    if (apt.includes('tower-1') || apt.includes('tower 1') || apt.includes('gt-1') || apt.includes('gt1')) return 'Golden Tower 1';
    if (apt.includes('tower-2') || apt.includes('tower 2') || apt.includes('gt-2') || apt.includes('gt2')) return 'Golden Tower 2';
    if (apt.includes('tower-3') || apt.includes('tower 3') || apt.includes('gt-3') || apt.includes('gt3')) return 'Golden Tower 3';

    if (
      loc.includes('main entry gate') ||
      loc.includes('central park') ||
      loc.includes('gymnasium') ||
      loc.includes('clubhouse') ||
      loc.includes('swimming pool') ||
      loc.includes('hall') ||
      loc.includes('haul') ||
      loc.includes('banquet') ||
      loc.includes('function') ||
      loc.includes('common')
    ) {
      return 'Common Area';
    }

    if (loc.includes('tower 1') || loc.includes('gt1') || sub.includes('gt1-') || loc.includes('gt-1')) return 'Golden Tower 1';
    if (loc.includes('tower 2') || loc.includes('gt2') || sub.includes('gt2-') || loc.includes('gt-2')) return 'Golden Tower 2';
    if (loc.includes('tower 3') || loc.includes('gt3') || sub.includes('gt3-') || loc.includes('gt-3')) return 'Golden Tower 3';

    return 'Common Area';
  };

  const getComplaintFloor = (cmp) => {
    if (cmp.floor) return cmp.floor;
    const loc = (cmp.location || '').toLowerCase();
    const title = (cmp.title || '').toLowerCase();
    const sub = (cmp.submittedBy || '').toLowerCase();

    if (loc.includes('rooftop') || title.includes('rooftop')) return 'Rooftop';
    if (loc.includes('basement') || loc.includes('p2') || loc.includes('p1')) {
      if (loc.includes('p2')) return 'Basement (P2)';
      if (loc.includes('p1')) return 'Basement (P1)';
      return 'Basement';
    }
    if (loc.includes('gymnasium') || loc.includes('gym') || loc.includes('central park') || loc.includes('gate') || loc.includes('ground')) {
      return 'Ground Floor';
    }
    if (loc.includes('sports annex')) return '1st Floor';

    const multiFloorMatch = loc.match(/(?:floor\s*(\d+\s*-\s*\d+)|(\d+(?:st|nd|rd|th)?\s*(?:&|and)\s*\d+(?:st|nd|rd|th)?)\s*floor)/i);
    if (multiFloorMatch) {
      return multiFloorMatch[1] ? `Floor ${multiFloorMatch[1]}` : multiFloorMatch[2] + ' Floor';
    }

    const singleFloorMatch = loc.match(/(\d+)(?:st|nd|rd|th)?\s*floor/i);
    if (singleFloorMatch) {
      return `${singleFloorMatch[1]}th Floor`;
    }

    const flatMatch = sub.match(/gt\d+-(\d+)/i) || loc.match(/gt\d+-(\d+)/i);
    if (flatMatch) {
      const flatNum = parseInt(flatMatch[1], 10);
      const floorNum = Math.floor(flatNum / 100);
      if (floorNum === 0) return 'Ground Floor';
      if (floorNum === 1) return '1st Floor';
      if (floorNum === 2) return '2nd Floor';
      if (floorNum === 3) return '3rd Floor';
      return `${floorNum}th Floor`;
    }

    return 'Common Floor';
  };

  const aptScopedComplaints = filterComplaintsByScope(complaints, selectedApartment, assignedTowers);

  const tower1Complaints = aptScopedComplaints.filter(c => getComplaintScope(c) === 'Golden Tower 1');
  const tower2Complaints = aptScopedComplaints.filter(c => getComplaintScope(c) === 'Golden Tower 2');
  const tower3Complaints = aptScopedComplaints.filter(c => getComplaintScope(c) === 'Golden Tower 3');
  const commonAreaComplaints = aptScopedComplaints.filter(c => getComplaintScope(c) === 'Common Area');

  const categoryStartsWithQuery = (cmp, q) => {
    const fullCat = String(cmp?.category || '').toLowerCase();
    const shortCat = String(getCategoryShort(cmp?.category) || '').toLowerCase();
    return (
      shortCat.startsWith(q) ||
      fullCat.startsWith(q) ||
      fullCat.split(/[\s/&,-]+/).some((w) => w && w.startsWith(q))
    );
  };

  const normalizedQuery = searchTerm.trim().toLowerCase();
  const hasCategoryMatchInComplaints = Boolean(
    normalizedQuery && aptScopedComplaints.some((c) => categoryStartsWithQuery(c, normalizedQuery))
  );
  const isKnownCategoryPrefix = Boolean(
    normalizedQuery && (serviceCategories || []).some((catName) =>
      String(catName || '').toLowerCase().split(/[\s/&,-]+/).some((w) => w && w.startsWith(normalizedQuery))
    )
  );

  const filteredComplaints = aptScopedComplaints.filter(cmp => {
    const normalizedStatus = getNormalizedComplaintStatus(cmp);
    const matchesStatus = statusFilter === 'All' 
      ? true 
      : normalizedStatus === statusFilter;
    const matchesPriority = priorityFilter === 'All' || cmp.priority === priorityFilter;
    const matchesCategory = doesCategoryMatchSelection(cmp.category, selectedCategories);
    const matchesScope = selectedScope === 'All' || getComplaintScope(cmp) === selectedScope;
    const matchesSearch = !normalizedQuery
      ? true
      : (hasCategoryMatchInComplaints || isKnownCategoryPrefix)
        ? categoryStartsWithQuery(cmp, normalizedQuery)
        : (
          String(cmp.category || '').toLowerCase().includes(normalizedQuery) ||
          String(getCategoryShort(cmp.category) || '').toLowerCase().includes(normalizedQuery) ||
          String(cmp.title || '').toLowerCase().includes(normalizedQuery) ||
          String(cmp.id || '').toLowerCase().includes(normalizedQuery) ||
          String(cmp.location || '').toLowerCase().includes(normalizedQuery) ||
          String(cmp.flatNumber || '').toLowerCase().includes(normalizedQuery) ||
          String(cmp.submittedBy || '').toLowerCase().includes(normalizedQuery) ||
          (cmp.assignedTo && cmp.assignedTo.toLowerCase().includes(normalizedQuery))
        );

    return matchesStatus && matchesPriority && matchesCategory && matchesScope && matchesSearch;
  });

  const totalFilteredCount = filteredComplaints.length;
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedComplaints = filteredComplaints.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const rangeStart = totalFilteredCount === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + ITEMS_PER_PAGE, totalFilteredCount);

  const getCategoryIcon = (cat) => {
    const c = (cat || '').toLowerCase();
    if (c.includes('lift') || c.includes('elevator')) return <Layers size={14} color="#3B82F6" />;
    if (c.includes('water') || c.includes('plumb')) return <Droplets size={14} color="#06B6D4" />;
    if (c.includes('light') || c.includes('elect')) return <Zap size={14} color="#F59E0B" />;
    if (c.includes('gym') || c.includes('sport')) return <Dumbbell size={14} color="#8B5CF6" />;
    if (c.includes('park') || c.includes('garden')) return <Trees size={14} color="#10B981" />;
    if (c.includes('hall') || c.includes('haul') || c.includes('banquet') || c.includes('function')) return <PartyPopper size={14} color="#EC4899" />;
    return <Wrench size={14} color="#64748B" />;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Page Title & Action */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Services
          </h1>
          {isTowerRestricted && (
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(245, 158, 11, 0.14)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              color: '#B45309'
            }}>
              Assigned Scope: {assignedTowers.map((t) => t.blockName || t.blockId).filter(Boolean).join(', ')} Only
            </span>
          )}
        </div>

        <button 
          className="btn btn-primary btn-sm"
          onClick={() => setActiveTab('submit-complaint')}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <PlusCircle size={16} />
          <span>Raise Service Request</span>
        </button>
      </div>

      {/* Tower & Common Area Cards (scoped when assigned to specific tower) */}
      <div className="grid-cols-4" style={{ gap: '14px' }}>
        {(!isTowerRestricted || assignedTowers.some((a) => doesTowerLabelMatch(a.blockName, 'Tower 1'))) && (
          <StatCard 
          title="GOLDEN TOWER 1"
          value={tower1Complaints.length}
          subtitle={`${tower1Complaints.filter(c => !['Resolved', 'Completed', 'Closed'].includes(c.status)).length} active issues`}
          icon={Building2}
          color="amber"
          compact
          onClick={() => setSelectedScope(prev => prev === 'Golden Tower 1' ? 'All' : 'Golden Tower 1')}
          style={{
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            transform: selectedScope === 'Golden Tower 1' ? 'translateY(-2px)' : 'none',
            boxShadow: selectedScope === 'Golden Tower 1' ? '0 0 0 2px #F59E0B, 0 4px 12px rgba(245, 158, 11, 0.25)' : undefined,
            borderLeft: '3px solid #F59E0B',
            backgroundColor: selectedScope === 'Golden Tower 1' ? 'rgba(245, 158, 11, 0.1)' : 'var(--card-bg)'
          }}
        />
        )}
        {(!isTowerRestricted || assignedTowers.some((a) => doesTowerLabelMatch(a.blockName, 'Tower 2'))) && (
        <StatCard 
          title="GOLDEN TOWER 2"
          value={tower2Complaints.length}
          subtitle={`${tower2Complaints.filter(c => !['Resolved', 'Completed', 'Closed'].includes(c.status)).length} active issues`}
          icon={Building2}
          color="blue"
          compact
          onClick={() => setSelectedScope(prev => prev === 'Golden Tower 2' ? 'All' : 'Golden Tower 2')}
          style={{
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            transform: selectedScope === 'Golden Tower 2' ? 'translateY(-2px)' : 'none',
            boxShadow: selectedScope === 'Golden Tower 2' ? '0 0 0 2px #3B82F6, 0 4px 12px rgba(59, 130, 246, 0.25)' : undefined,
            borderLeft: '3px solid #2563EB',
            backgroundColor: selectedScope === 'Golden Tower 2' ? 'rgba(37, 99, 235, 0.1)' : 'var(--card-bg)'
          }}
        />
        )}
        {(!isTowerRestricted || assignedTowers.some((a) => doesTowerLabelMatch(a.blockName, 'Tower 3'))) && (
        <StatCard 
          title="GOLDEN TOWER 3"
          value={tower3Complaints.length}
          subtitle={`${tower3Complaints.filter(c => !['Resolved', 'Completed', 'Closed'].includes(c.status)).length} active issues`}
          icon={Building2}
          color="indigo"
          compact
          onClick={() => setSelectedScope(prev => prev === 'Golden Tower 3' ? 'All' : 'Golden Tower 3')}
          style={{
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            transform: selectedScope === 'Golden Tower 3' ? 'translateY(-2px)' : 'none',
            boxShadow: selectedScope === 'Golden Tower 3' ? '0 0 0 2px #6366F1, 0 4px 12px rgba(99, 102, 241, 0.25)' : undefined,
            borderLeft: '3px solid #6366F1',
            backgroundColor: selectedScope === 'Golden Tower 3' ? 'rgba(99, 102, 241, 0.1)' : 'var(--card-bg)'
          }}
        />
        )}
        {!isTowerRestricted && (
        <StatCard 
          title="COMMON AREA"
          value={commonAreaComplaints.length}
          subtitle={`${commonAreaComplaints.filter(c => !['Resolved', 'Completed', 'Closed'].includes(c.status)).length} active issues`}
          icon={Trees}
          color="green"
          compact
          onClick={() => setSelectedScope(prev => prev === 'Common Area' ? 'All' : 'Common Area')}
          style={{
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            transform: selectedScope === 'Common Area' ? 'translateY(-2px)' : 'none',
            boxShadow: selectedScope === 'Common Area' ? '0 0 0 2px #10B981, 0 4px 12px rgba(16, 185, 129, 0.25)' : undefined,
            borderLeft: '3px solid #10B981',
            backgroundColor: selectedScope === 'Common Area' ? 'rgba(16, 185, 129, 0.1)' : 'var(--card-bg)'
          }}
        />
        )}
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        backgroundColor: 'var(--card-bg, #FFFFFF)',
        borderRadius: '12px',
        padding: '14px 18px',
        border: '1px solid var(--border-color, #E2E8F0)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
          {/* Search Input */}
          <div style={{ position: 'relative', width: '260px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#94A3B8' }} />
            <input 
              type="text" 
              placeholder="Search category, ticket ID, asset, person..." 
              className="form-control"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '32px', height: '36px', fontSize: '0.8125rem', borderRadius: '6px' }}
            />
          </div>

          {/* Service Categories Multi-Select Dropdown (Live SQL) */}
          <ServiceCategoriesDropdown
            categories={serviceCategories}
            selectedCategories={selectedCategories}
            onChange={setSelectedCategories}
            height="36px"
          />

          {/* Status Dropdown */}
          <select 
            className="form-control"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ 
              width: 'auto', 
              height: '36px', 
              padding: '0 30px 0 10px', 
              fontSize: '0.8125rem', 
              borderRadius: '6px',
              lineHeight: '34px',
              boxSizing: 'border-box'
            }}
          >
            <option value="All">All Statuses</option>
            <option value="Pending Approval">Pending Approval</option>
            <option value="Approved">Approved</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
            <option value="Closed">Closed</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
          Showing <strong>{rangeStart}–{rangeEnd}</strong> of <strong>{totalFilteredCount}</strong> work orders
        </span>
      </div>

      {/* Classified Table matching parallel app */}
      <div style={{
        backgroundColor: 'var(--card-bg, #FFFFFF)',
        borderRadius: '10px',
        border: '1px solid var(--border-color, #E2E8F0)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div className="table-responsive">
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color, #E2E8F0)', backgroundColor: 'var(--bg-hover, #F8FAFC)' }}>
                <th style={{ padding: '8px 10px', fontSize: '0.675rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: '7%', textAlign: 'center' }}>S.NO</th>
                <th style={{ padding: '8px 10px', fontSize: '0.675rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: '15%' }}>CATEGORY</th>
                <th style={{ padding: '8px 10px', fontSize: '0.675rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: '25%' }}>LOCATION</th>
                <th style={{ padding: '8px 10px', fontSize: '0.675rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: '17%', textAlign: 'center' }}>ASSIGNED TECHNICIAN</th>
                <th style={{ padding: '8px 10px', fontSize: '0.675rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: '13%' }}>STATUS</th>
                <th style={{ padding: '8px 10px', fontSize: '0.675rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: '9%', textAlign: 'center' }}>IMAGE</th>
                <th style={{ padding: '8px 10px', fontSize: '0.675rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', width: '14%', textAlign: 'center' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {paginatedComplaints.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#64748B', fontSize: '0.8rem' }}>
                    No complaints match your criteria.
                  </td>
                </tr>
              ) : (
                paginatedComplaints.map((cmp, index) => {
                  const normalizedStatus = getNormalizedComplaintStatus(cmp);
                  const isRejected = normalizedStatus === 'Rejected';
                  const isAwaitingApproval = !isRejected && !isComplaintApproved(cmp);
                  const isPending = cmp.status === 'Pending' || cmp.status === 'Submitted';
                  const isInProgress = cmp.status === 'In Progress' || cmp.status === 'Assigned';

                  return (
                    <tr 
                      key={cmp.id} 
                      onClick={() => setSelectedComplaint(cmp)}
                      style={{ 
                        borderBottom: '1px solid var(--border-color)',
                        backgroundColor: 'transparent',
                        transition: 'background-color 0.15s ease',
                        cursor: 'pointer'
                      }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      {/* S.NO */}
                      <td style={{ padding: '8px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <span style={{
                          backgroundColor: '#F1F5F9',
                          color: '#475569',
                          padding: '2px 7px',
                          borderRadius: '5px',
                          fontWeight: 700,
                          fontSize: '0.72rem'
                        }}>
                          {startIndex + index + 1}
                        </span>
                      </td>

                      {/* CATEGORY */}
                      <td style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} title={cmp.title}>
                          <div style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            backgroundColor: '#F1F5F9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {getCategoryIcon(cmp.category)}
                          </div>
                          <span style={{ fontWeight: 650, fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
                            {getCategoryShort(cmp.category)}
                          </span>
                        </div>
                      </td>

                      {/* LOCATION */}
                      <td style={{ padding: '8px 10px', overflow: 'hidden' }}>
                        <div style={{
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {[
                            cmp.apartment || 'Community',
                            cmp.tower && cmp.tower !== cmp.apartment ? cmp.tower : '',
                            cmp.flatNumber ? `Flat ${cmp.flatNumber}` : ''
                          ].filter(Boolean).join(' • ')}
                        </div>
                        <div style={{
                          fontSize: '0.7rem',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.35,
                          marginTop: '2px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {[
                            cmp.location && cmp.location !== cmp.tower ? cmp.location : '',
                            cmp.title && cmp.title !== cmp.location ? cmp.title : ''
                          ].filter(Boolean).join(' — ') || cmp.complaintScope || 'Common Area'}
                        </div>
                      </td>

                      {/* ASSIGNED TECHNICIAN */}
                      <td style={{ padding: '8px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {cmp.assignedTo && cmp.assignedTo !== 'Unassigned' ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }} />
                            <span>{cmp.assignedTo.split('(')[0].trim()}</span>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                            -
                          </span>
                        )}
                      </td>

                      {/* STATUS PILL */}
                      <td style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>
                        {(() => {
                          const displayStatus = getNormalizedComplaintStatus(cmp);
                          const statusStyles = {
                            Rejected: { bg: '#FEE2E2', color: '#991B1B', border: '#FCA5A5', dot: '#DC2626' },
                            'Pending Approval': { bg: '#FEF3C7', color: '#92400E', border: '#FCD34D', dot: '#D97706' },
                            Approved: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE', dot: '#2563EB' },
                            Assigned: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE', dot: '#3B82F6' },
                            'In Progress': { bg: '#F5F3FF', color: '#5B21B6', border: '#DDD6FE', dot: '#7C3AED' },
                            'On Hold': { bg: '#FEF3C7', color: '#B45309', border: '#FCD34D', dot: '#D97706' },
                            Completed: { bg: '#ECFDF5', color: '#065F46', border: '#A7F3D0', dot: '#059669' },
                            Closed: { bg: '#F1F5F9', color: '#334155', border: '#CBD5E1', dot: '#475569' }
                          };
                          const st = statusStyles[displayStatus] || statusStyles.Approved;

                          return (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '3px 9px',
                                borderRadius: '9999px',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                backgroundColor: st.bg,
                                color: st.color,
                                border: `1px solid ${st.border}`
                              }}>
                                <span style={{
                                  width: '6px',
                                  height: '6px',
                                  borderRadius: '50%',
                                  backgroundColor: st.dot
                                }} />
                                {displayStatus}
                              </span>
                            </div>
                          );
                        })()}
                      </td>

                      {/* IMAGE */}
                      <td style={{ padding: '8px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {(() => {
                          const uploadedCount = Array.isArray(cmp.attachments) ? cmp.attachments.length : 0;
                          const fallbackPlaceholder = (SAMPLE_ISSUE_PHOTOS && SAMPLE_ISSUE_PHOTOS[cmp.category]) || getCategoryPlaceholderPhoto(cmp.category);
                          const firstImg = (uploadedCount > 0 ? cmp.attachments[0]?.url : '') ||
                            cmp.photoUrl ||
                            fallbackPlaceholder;

                          return (
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedComplaint(cmp);
                              }}
                              style={{
                                position: 'relative',
                                width: '44px',
                                height: '34px',
                                cursor: 'pointer',
                                display: 'inline-block',
                                verticalAlign: 'middle'
                              }}
                              title="Click to view full work order popup"
                            >
                              <div
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  borderRadius: '6px',
                                  overflow: 'hidden',
                                  border: '1.5px solid #CBD5E1',
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                                  transition: 'all 0.15s ease',
                                  backgroundColor: '#0F172A'
                                }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.transform = 'scale(1.08)';
                                  e.currentTarget.style.borderColor = '#2563EB';
                                  e.currentTarget.style.boxShadow = '0 4px 10px rgba(37, 99, 235, 0.25)';
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.transform = 'scale(1.0)';
                                  e.currentTarget.style.borderColor = '#CBD5E1';
                                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)';
                                }}
                              >
                                <img
                                  src={firstImg}
                                  alt={cmp.title}
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = getCategoryPlaceholderPhoto(cmp.category);
                                  }}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    display: 'block'
                                  }}
                                />
                              </div>

                              {uploadedCount > 0 && (
                                <span
                                  style={{
                                    position: 'absolute',
                                    top: '-6px',
                                    right: '-6px',
                                    minWidth: '17px',
                                    height: '17px',
                                    padding: '0 4px',
                                    borderRadius: '9999px',
                                    backgroundColor: '#DC2626',
                                    color: '#FFFFFF',
                                    fontSize: '0.625rem',
                                    fontWeight: 800,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: '1.5px solid #FFFFFF',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                                    lineHeight: 1
                                  }}
                                >
                                  {uploadedCount}
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </td>

                      {/* ACTION */}
                      <td style={{ padding: '8px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {isRejected ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedComplaint(cmp);
                              }}
                              style={{
                                backgroundColor: 'transparent',
                                border: '1px solid var(--border-color)',
                                color: 'var(--text-secondary)',
                                padding: '4px 9px',
                                borderRadius: '5px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                transition: 'all 0.15s ease'
                              }}
                              onMouseEnter={e => {
                                e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                                e.currentTarget.style.borderColor = 'var(--text-secondary)';
                              }}
                              onMouseLeave={e => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.borderColor = 'var(--border-color)';
                              }}
                            >
                              <span>Rejected</span>
                              <ChevronRight size={12} />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedComplaint(cmp);
                              }}
                              style={{
                                backgroundColor: isAwaitingApproval ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                                border: isAwaitingApproval ? '1px solid #F59E0B' : '1px solid var(--border-color)',
                                color: isAwaitingApproval ? '#F59E0B' : 'var(--electric-blue)',
                                padding: '4px 9px',
                                borderRadius: '5px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                transition: 'all 0.15s ease'
                              }}
                              onMouseEnter={e => {
                                e.currentTarget.style.backgroundColor = 'rgba(37, 99, 235, 0.15)';
                                e.currentTarget.style.borderColor = 'var(--electric-blue)';
                              }}
                              onMouseLeave={e => {
                                e.currentTarget.style.backgroundColor = isAwaitingApproval ? 'rgba(245, 158, 11, 0.15)' : 'transparent';
                                e.currentTarget.style.borderColor = isAwaitingApproval ? '#F59E0B' : 'var(--border-color)';
                              }}
                            >
                              <span>{isAwaitingApproval ? 'Review & Approve' : 'Manage'}</span>
                              <ChevronRight size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 10-per-page Table Pagination Controls */}
        <div
          data-testid="services-pagination"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            padding: '12px 16px',
            borderTop: '1px solid var(--border-color, #E2E8F0)',
            backgroundColor: 'var(--bg-hover, #F8FAFC)'
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Page {safePage} of {totalPages} • Showing {rangeStart}–{rangeEnd} of {totalFilteredCount} ({ITEMS_PER_PAGE} per page)
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '5px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border-color, #CBD5E1)',
                backgroundColor: 'var(--card-bg, #FFFFFF)',
                color: safePage <= 1 ? 'var(--text-muted, #94A3B8)' : 'var(--text-primary)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                opacity: safePage <= 1 ? 0.6 : 1
              }}
            >
              <ChevronLeft size={14} /> Prev
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
              const active = pageNum === safePage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    minWidth: '30px',
                    height: '30px',
                    padding: '0 8px',
                    borderRadius: '6px',
                    border: active ? '1px solid var(--electric-blue)' : '1px solid var(--border-color, #CBD5E1)',
                    backgroundColor: active ? 'var(--electric-blue)' : 'var(--card-bg, #FFFFFF)',
                    color: active ? '#FFFFFF' : 'var(--text-primary)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '5px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border-color, #CBD5E1)',
                backgroundColor: 'var(--card-bg, #FFFFFF)',
                color: safePage >= totalPages ? 'var(--text-muted, #94A3B8)' : 'var(--text-primary)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                opacity: safePage >= totalPages ? 0.6 : 1
              }}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Details & Dispatch Modal */}
      {selectedComplaint && (
        <ComplaintDetailsModal
          key={selectedComplaint.id}
          complaint={complaints.find(c => c.id === selectedComplaint.id) || selectedComplaint}
          isOpen={!!selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
        />
      )}

      {/* Complaint Tracking Modal */}
      {trackingComplaint && (
        <ComplaintTrackingModal
          complaint={complaints.find(c => c.id === trackingComplaint.id) || trackingComplaint}
          isOpen={!!trackingComplaint}
          onClose={() => setTrackingComplaint(null)}
        />
      )}
    </div>
  );
};
