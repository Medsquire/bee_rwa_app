import React, { useState, useMemo } from 'react';
import { useRwa } from '../context/RwaContext';
import { ServiceCategoriesDropdown, getCategoryVisual } from '../components/ServiceCategoriesDropdown';
import {
  getAgencyStatus,
  isContractedRwaAgency,
  formatCountLabel,
  formatAgencyPhone
} from '../utils/agencyHelpers';
import {
  ShieldCheck,
  Search,
  Building2,
  Phone,
  Mail,
  Layers,
  AlertTriangle,
  Wrench,
  UserCheck,
  Users,
  X,
  CheckCircle2,
  MapPin,
  Clock,
  Award
} from 'lucide-react';

const getServiceCategory = (service) => {
  if (typeof service === 'string') return service.trim();
  return String(service?.category || service?.Category || '').trim();
};

const getAgencyEmployeeCount = (agency) => (
  Array.isArray(agency?.personnel) && agency.personnel.length > 0
    ? agency.personnel.filter((p) => String(p?.name || '').trim().length > 0).length
    : Number(agency?.totalPersonnel || agency?.employeeCount || 0)
);

const getAgencyTotalEmployeeCount = (agency) => {
  const assigned = getAgencyEmployeeCount(agency);
  const companyCount = Number(agency?.company?.numberOfEmployees || agency?.numberOfEmployees || 0);
  return companyCount > 0 ? companyCount : assigned;
};

const getAgencyCategories = (agency) => {
  const fromServices = Array.isArray(agency?.services)
    ? agency.services.map(getServiceCategory)
    : [];
  if (fromServices.length > 0) {
    return [...new Set(fromServices.filter(Boolean))];
  }
  const fallback = [
    ...(Array.isArray(agency?.categories) ? agency.categories : []),
    agency?.category
  ];
  return [...new Set(fallback.map((c) => String(c || '').trim()).filter(Boolean))];
};

export const AgencyManagement = () => {
  const {
    agencies = [],
    serviceCategories = [],
    setActiveTab,
    theme
  } = useRwa();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedAgencyModal, setSelectedAgencyModal] = useState(null);
  const [modalTab, setModalTab] = useState('services'); // 'services' | 'team' | 'apartments'
  const [modalServiceSearch, setModalServiceSearch] = useState('');

  const contractedAgencies = useMemo(
    () => (agencies || []).filter(isContractedRwaAgency),
    [agencies]
  );

  // Live SQL categories only: combine Config.ServiceCategories + active Agency.Services categories
  const liveSqlCategories = useMemo(() => {
    const fromServices = contractedAgencies.flatMap((a) =>
      Array.isArray(a.services) ? a.services.map(getServiceCategory) : []
    );
    const merged = [...serviceCategories, ...fromServices]
      .map((c) => String(c || '').trim())
      .filter(Boolean);
    return [...new Set(merged)];
  }, [contractedAgencies, serviceCategories]);

  // Top KPI totals computed from live SQL fields
  const totalAgenciesCount = contractedAgencies.length;
  const activeAgenciesCount = contractedAgencies.filter((a) => getAgencyStatus(a) === 'Active').length;
  const inactiveAgenciesCount = contractedAgencies.filter((a) => getAgencyStatus(a) !== 'Active').length;
  const totalServiceCount = contractedAgencies.reduce(
    (sum, a) => sum + (Array.isArray(a.services) && a.services.length > 0 ? a.services.length : Number(a.totalServices || 0)),
    0
  );
  const totalEmployeeCount = contractedAgencies.reduce(
    (sum, a) => sum + getAgencyEmployeeCount(a),
    0
  );
  const totalCompanyEmployeeCount = contractedAgencies.reduce(
    (sum, a) => sum + getAgencyTotalEmployeeCount(a),
    0
  );

  const filteredAgencies = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return contractedAgencies.filter((agy) => {
      const status = getAgencyStatus(agy);
      const cats = getAgencyCategories(agy);
      const leadName = agy.contactPerson || [agy.agent?.firstName, agy.agent?.lastName].filter(Boolean).join(' ') || '';

      const matchesSearch =
        !term ||
        (agy.name || '').toLowerCase().includes(term) ||
        leadName.toLowerCase().includes(term) ||
        (agy.registrationRefNumber || '').toLowerCase().includes(term) ||
        (agy.city || '').toLowerCase().includes(term) ||
        (agy.phone || '').includes(term) ||
        cats.some((c) => c.toLowerCase().includes(term));

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.some((sel) =>
          cats.some((c) => c.toLowerCase() === sel.toLowerCase())
        );

      const matchesStatus =
        statusFilter === 'All'
          ? true
          : statusFilter === 'Active'
            ? status === 'Active'
            : status !== 'Active';

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [contractedAgencies, searchTerm, selectedCategories, statusFilter]);

  const openAgencyModal = (agency, initialTab = 'services') => {
    setSelectedAgencyModal(agency);
    setModalTab(initialTab);
    setModalServiceSearch('');
  };

  const statCards = [
    {
      label: 'AGENCY COUNT',
      value: totalAgenciesCount,
      sub: 'Total contracted',
      accent: '#6366F1',
      bg: theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.12)',
      icon: Building2,
      onClick: () => { setStatusFilter('All'); setSelectedCategories([]); }
    },
    {
      label: 'ACTIVE AGENCIES',
      value: activeAgenciesCount,
      sub: `${activeAgenciesCount} operational`,
      accent: '#16A34A',
      bg: theme === 'dark' ? 'rgba(22, 163, 74, 0.2)' : 'rgba(22, 163, 74, 0.12)',
      icon: ShieldCheck,
      onClick: () => setStatusFilter((p) => (p === 'Active' ? 'All' : 'Active'))
    },
    {
      label: 'INACTIVE AGENCIES',
      value: inactiveAgenciesCount,
      sub: `${inactiveAgenciesCount} paused / expired`,
      accent: '#EF4444',
      bg: theme === 'dark' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.12)',
      icon: AlertTriangle,
      onClick: () => setStatusFilter((p) => (p === 'Inactive' ? 'All' : 'Inactive'))
    },
    {
      label: 'SERVICES',
      value: totalServiceCount,
      sub: `${liveSqlCategories.length} live categories`,
      accent: '#0D9488',
      bg: theme === 'dark' ? 'rgba(13, 148, 136, 0.2)' : 'rgba(13, 148, 136, 0.12)',
      icon: Wrench,
      onClick: () => { setStatusFilter('All'); setSelectedCategories([]); }
    },
    {
      label: 'TOTAL EMPLOYEES',
      value: totalCompanyEmployeeCount,
      sub: `${totalEmployeeCount} field employees`,
      accent: '#2563EB',
      bg: theme === 'dark' ? 'rgba(37, 99, 235, 0.2)' : 'rgba(37, 99, 235, 0.12)',
      icon: Users,
      onClick: null
    }
  ];

  const modalServices = Array.isArray(selectedAgencyModal?.services) ? selectedAgencyModal.services : [];
  const filteredModalServices = modalServices.filter((svc) => {
    if (!modalServiceSearch.trim()) return true;
    const q = modalServiceSearch.toLowerCase();
    return (
      String(svc.category || '').toLowerCase().includes(q) ||
      String(svc.specialization || '').toLowerCase().includes(q) ||
      String(svc.description || '').toLowerCase().includes(q)
    );
  });
  const modalPersonnel = Array.isArray(selectedAgencyModal?.personnel)
    ? selectedAgencyModal.personnel.filter((p) => String(p?.name || '').trim().length > 0)
    : [];
  const modalAssignments = Array.isArray(selectedAgencyModal?.propertyAssignments) ? selectedAgencyModal.propertyAssignments : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* 1. Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Agencies
          </h1>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              onClick={card.onClick || undefined}
              style={{
                backgroundColor: 'var(--card-bg)',
                borderRadius: '10px',
                padding: '12px 14px',
                border: '1px solid var(--border-color)',
                borderLeft: `3px solid ${card.accent}`,
                boxShadow: 'var(--shadow-sm)',
                cursor: card.onClick ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div>
                <div style={{ fontSize: '0.675rem', fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.03em' }}>
                  {card.label}
                </div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px', lineHeight: 1.1 }}>
                  {card.value}
                </div>
                <div style={{ fontSize: '0.6875rem', color: card.accent, fontWeight: 600, marginTop: '2px' }}>
                  {card.sub}
                </div>
              </div>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: card.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: card.accent,
                  flexShrink: 0
                }}
              >
                <Icon size={17} strokeWidth={1.75} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Filter Bar (Status + Multi-Select SQL Service Categories Dropdown + Search) */}
      <div
        style={{
          backgroundColor: 'var(--card-bg)',
          borderRadius: '12px',
          padding: '12px 14px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Status Filter Segmented Bar */}
          <div style={{ display: 'inline-flex', alignItems: 'center', backgroundColor: 'var(--bg-hover)', borderRadius: '8px', padding: '3px', gap: '4px' }}>
            {[
              { id: 'All', label: `All (${totalAgenciesCount})`, activeBg: 'var(--card-bg)', activeColor: 'var(--text-primary)', dot: null },
              { id: 'Active', label: `Active (${activeAgenciesCount})`, activeBg: '#16A34A', activeColor: '#FFFFFF', dot: '#22C55E' },
              { id: 'Inactive', label: `Inactive (${inactiveAgenciesCount})`, activeBg: '#EF4444', activeColor: '#FFFFFF', dot: '#EF4444' }
            ].map((st) => {
              const selected = statusFilter === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: selected ? st.activeBg : 'transparent',
                    color: selected ? st.activeColor : 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: selected ? 'var(--shadow-sm)' : 'none'
                  }}
                >
                  {st.dot && (
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: selected ? '#FFFFFF' : st.dot
                      }}
                    />
                  )}
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>

          {/* Multi-Select SQL Service Categories Dropdown */}
          <ServiceCategoriesDropdown
            categories={liveSqlCategories}
            selectedCategories={selectedCategories}
            onChange={setSelectedCategories}
          />
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '250px', maxWidth: '100%' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '9px', color: 'var(--text-muted)' }} />
          <input
            id="agency-search-input"
            name="agencySearch"
            aria-label="Search agency, contact, or service"
            type="text"
            placeholder="Search agency, contact, service..."
            className="form-control"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              paddingLeft: '32px',
              height: '33px',
              fontSize: '0.8rem',
              borderRadius: '8px'
            }}
          />
        </div>
      </div>

      {/* 4. Agency Cards Grid */}
      {filteredAgencies.length === 0 ? (
        <div
          style={{
            padding: '40px 20px',
            textAlign: 'center',
            backgroundColor: 'var(--card-bg)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)'
          }}
        >
          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem' }}>No agencies match the selected SQL filter.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategories([]);
              setStatusFilter('All');
            }}
            style={{ marginTop: '12px' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
            gap: '16px'
          }}
        >
          {filteredAgencies.map((agency) => {
            const status = getAgencyStatus(agency);
            const isActive = status === 'Active';
            const serviceCount = Array.isArray(agency.services) && agency.services.length > 0
              ? agency.services.length
              : Number(agency.totalServices || 0);
            const staffCount = getAgencyEmployeeCount(agency);
            const totalAgencyEmployees = getAgencyTotalEmployeeCount(agency);
            const leadName = agency.contactPerson || [agency.agent?.firstName, agency.agent?.lastName].filter(Boolean).join(' ') || 'Agency Lead';
            const leadDesignation = agency.agent?.designation || agency.category || 'Facility Management';
            const initials = agency.logoText || (agency.name || 'AG').split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();

            return (
              <div
                key={agency.id}
                style={{
                  backgroundColor: 'var(--card-bg)',
                  borderRadius: '14px',
                  border: isActive ? '1px solid var(--border-color)' : '1px solid rgba(239, 68, 68, 0.35)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  overflow: 'hidden'
                }}
              >
                {/* Top Accent Bar */}
                <div
                  style={{
                    height: '4px',
                    background: isActive
                      ? 'linear-gradient(90deg, #2563EB 0%, #06B6D4 100%)'
                      : 'linear-gradient(90deg, #EF4444 0%, #F97316 100%)'
                  }}
                />

                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Header: Monogram, Name, Reg Ref & Status */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '12px',
                          background: 'linear-gradient(135deg, #1D4ED8 0%, #3B82F6 100%)',
                          color: '#FFFFFF',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          letterSpacing: '0.03em'
                        }}
                      >
                        {initials}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h3
                          title={agency.name}
                          style={{
                            margin: 0,
                            fontSize: '1.02rem',
                            fontWeight: 800,
                            color: 'var(--text-primary)',
                            lineHeight: 1.25
                          }}
                        >
                          {agency.name}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '4px', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                          {agency.registrationRefNumber && (
                            <span style={{ fontWeight: 600 }}>{agency.registrationRefNumber}</span>
                          )}
                          {(agency.city || agency.state) && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <MapPin size={11} />
                              {[agency.city, agency.state].filter(Boolean).join(', ')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        backgroundColor: isActive ? 'rgba(22, 163, 74, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                        color: isActive ? '#16A34A' : '#EF4444',
                        border: isActive ? '1px solid rgba(34, 197, 94, 0.35)' : '1px solid rgba(239, 68, 68, 0.35)',
                        flexShrink: 0
                      }}
                    >
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor: isActive ? '#22C55E' : '#EF4444'
                        }}
                      />
                      <span>{status}</span>
                    </span>
                  </div>

                  {/* Contact Info Box */}
                  <div
                    style={{
                      backgroundColor: 'var(--bg-hover)',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      border: '1px solid var(--border-color)',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '10px'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Point of Contact
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <UserCheck size={13} color="#10B981" />
                        <span>{leadName}</span>
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '1px' }}>
                        {leadDesignation}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '4px', fontSize: '0.75rem' }}>
                      {agency.phone && (
                        <a
                          href={`tel:${agency.phone}`}
                          style={{ color: 'var(--electric-blue)', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                          <Phone size={12} />
                          <span>{agency.phone}</span>
                        </a>
                      )}
                      {agency.email && (
                        <a
                          href={`mailto:${agency.email}`}
                          style={{ color: 'var(--text-secondary)', fontWeight: 500, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px', overflow: 'hidden', textOverflow: 'ellipsis' }}
                        >
                          <Mail size={12} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{agency.email}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Key Metrics Pills */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => openAgencyModal(agency, 'team')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '5px 10px',
                        borderRadius: '7px',
                        border: 'none',
                        backgroundColor: 'rgba(37, 99, 235, 0.12)',
                        color: '#2563EB',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      <Users size={13} />
                      <span>{formatCountLabel(staffCount, 'Employee')}</span>
                    </button>

                  

                    <button
                      type="button"
                      onClick={() => openAgencyModal(agency, 'services')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '5px 10px',
                        borderRadius: '7px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-hover)',
                        color: 'var(--text-primary)',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      <Wrench size={13} color="#0D9488" />
                      <span>{formatCountLabel(serviceCount, 'Service')}</span>
                    </button>
                  </div>
                </div>

                {/* Footer Actions */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px 16px',
                    borderTop: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-hover)'
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openAgencyModal(agency, 'services')}
                    style={{
                      flex: 1,
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      fontSize: '0.78rem',
                      fontWeight: 700
                    }}
                  >
                    <Layers size={14} />
                    <span>View Services & Team</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setActiveTab('complaints')}
                    style={{
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      borderColor: 'var(--border-color)',
                      backgroundColor: 'var(--card-bg)'
                    }}
                  >
                    <Wrench size={14} color="#0D9488" />
                    <span>Service Requests</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. Detailed Agency Modal (Services, Team, Apartments) */}
      {selectedAgencyModal && (() => {
        const modalStatus = getAgencyStatus(selectedAgencyModal);
        const isModalActive = modalStatus === 'Active';
        const modalInitials = selectedAgencyModal.logoText || (selectedAgencyModal.name || 'AG').split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
        const modalLead = selectedAgencyModal.contactPerson || [selectedAgencyModal.agent?.firstName, selectedAgencyModal.agent?.lastName].filter(Boolean).join(' ') || 'Agency Lead';

        return (
          <div
            onClick={() => setSelectedAgencyModal(null)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(3px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: 'var(--card-bg)',
                color: 'var(--text-primary)',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                maxWidth: '720px',
                width: '100%',
                maxHeight: '88vh',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                boxShadow: '0 24px 48px -12px rgba(0, 0, 0, 0.35)'
              }}
            >
              {/* Modal Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #1D4ED8 0%, #3B82F6 100%)',
                      color: '#FFFFFF',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {modalInitials}
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800 }}>{selectedAgencyModal.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px', fontSize: '0.75rem' }}>
                      <span style={{ color: isModalActive ? '#16A34A' : '#EF4444', fontWeight: 700 }}>
                        ● {isModalActive ? 'Active Contractor' : 'Inactive Contractor'}
                      </span>
                      {selectedAgencyModal.registrationRefNumber && (
                        <>
                          <span style={{ color: 'var(--text-muted)' }}>•</span>
                          <span style={{ color: 'var(--text-secondary)' }}>{selectedAgencyModal.registrationRefNumber}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close agency details modal"
                  title="Close"
                  onClick={() => setSelectedAgencyModal(null)}
                  style={{
                    background: 'var(--bg-hover)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    width: '32px',
                    height: '32px',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Modal Body */}
              <div style={{ padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Lead & Quick Status Control */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--bg-hover)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '0.8rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700 }}>
                      <UserCheck size={14} color="#10B981" /> {modalLead}
                    </span>
                    {selectedAgencyModal.phone && (
                      <a href={`tel:${selectedAgencyModal.phone}`} style={{ color: 'var(--electric-blue)', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Phone size={12} /> {selectedAgencyModal.phone}
                      </a>
                    )}
                    {selectedAgencyModal.email && (
                      <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Mail size={12} /> {selectedAgencyModal.email}
                      </span>
                    )}
                  </div>
                </div>

                {/* Modal Tabs */}
                <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  {[
                    { id: 'services', label: `Services (${modalServices.length})` },
                    { id: 'team', label: `Employees (${modalPersonnel.length})` },
                    { id: 'apartments', label: `Apartments (${modalAssignments.length})` }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setModalTab(tab.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '7px',
                        border: modalTab === tab.id ? '1px solid #2563EB' : '1px solid var(--border-color)',
                        backgroundColor: modalTab === tab.id ? '#2563EB' : 'var(--card-bg)',
                        color: modalTab === tab.id ? '#FFFFFF' : 'var(--text-secondary)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Live Services */}
                {modalTab === 'services' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={13} style={{ position: 'absolute', left: '10px', top: '9px', color: 'var(--text-muted)' }} />
                      <input
                        id="modal-service-filter"
                        name="modalServiceFilter"
                        aria-label="Filter agency services"
                        type="text"
                        className="form-control"
                        placeholder="Filter services..."
                        value={modalServiceSearch}
                        onChange={(e) => setModalServiceSearch(e.target.value)}
                        style={{ paddingLeft: '30px', height: '32px', fontSize: '0.78rem' }}
                      />
                    </div>

                    {filteredModalServices.length === 0 ? (
                      <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        No services found.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {filteredModalServices.map((svc, idx) => {
                          const catName = getServiceCategory(svc) || 'General Service';
                          const vis = getCategoryVisual(catName);
                          return (
                            <div
                              key={svc.id || idx}
                              style={{
                                padding: '10px 12px',
                                borderRadius: '9px',
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--card-bg)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '4px'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <CheckCircle2 size={14} color="#16A34A" />
                                  <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                    {catName}
                                  </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  {svc.experienceYears ? (
                                    <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '5px', backgroundColor: vis.bg, color: vis.color }}>
                                      {svc.experienceYears}+ yrs exp
                                    </span>
                                  ) : null}
                                  {svc.availability && (
                                    <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '2px 7px', borderRadius: '5px', backgroundColor: 'rgba(22, 163, 74, 0.12)', color: '#16A34A' }}>
                                      {svc.availability}
                                    </span>
                                  )}
                                </div>
                              </div>
                              {svc.specialization && (
                                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', paddingLeft: '22px' }}>
                                  {svc.specialization}
                                </div>
                              )}
                              {(svc.certifications || svc.coverageArea) && (
                                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', paddingLeft: '22px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                  {svc.certifications && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                      <Award size={11} /> {svc.certifications}
                                    </span>
                                  )}
                                  {svc.coverageArea && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                      <MapPin size={11} /> {svc.coverageArea}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 2: Live SQL Personnel */}
                {modalTab === 'team' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
                    {modalPersonnel.length === 0 ? (
                      <div style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        No personnel records assigned.
                      </div>
                    ) : (
                      modalPersonnel.map((person, idx) => (
                        <div
                          key={person.id || idx}
                          style={{
                            padding: '10px 12px',
                            borderRadius: '9px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-hover)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                            <strong style={{ fontSize: '0.84rem' }}>{person.name}</strong>
                            <span style={{ fontSize: '0.67rem', fontWeight: 700, padding: '2px 7px', borderRadius: '999px', backgroundColor: 'rgba(22, 163, 74, 0.14)', color: '#16A34A' }}>
                              {person.status || 'Available'}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                            {person.role || 'Technician'}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '2px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {person.phone && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                <Phone size={11} /> {formatAgencyPhone(person.phone)}
                              </span>
                            )}
                            {person.currentShift && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                <Clock size={11} /> {person.currentShift}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 3: Live SQL Apartment Assignments */}
                {modalTab === 'apartments' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {modalAssignments.length === 0 ? (
                      <div style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        No property assignments found in SQL.
                      </div>
                    ) : (
                      modalAssignments.map((asg, idx) => (
                        <div
                          key={`${asg.propertyId || idx}`}
                          style={{
                            padding: '10px 12px',
                            borderRadius: '9px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'var(--bg-hover)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                            flexWrap: 'wrap'
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                              {asg.propertyName} {asg.propertyCode ? `(${asg.propertyCode})` : ''}
                            </div>
                            <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              {asg.assignmentType || 'Full Maintenance'} • {[asg.city, asg.state].filter(Boolean).join(', ')}
                            </div>
                            {asg.comments && (
                              <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                {asg.comments}
                              </div>
                            )}
                          </div>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '3px 9px', borderRadius: '999px', backgroundColor: 'rgba(22, 163, 74, 0.14)', color: '#16A34A' }}>
                            {asg.status || 'Active'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 20px',
                  borderTop: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-hover)'
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSelectedAgencyModal(null);
                    setActiveTab('complaints');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--card-bg)'
                  }}
                >
                  <Wrench size={14} color="#0D9488" />
                  <span>View Service Requests</span>
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSelectedAgencyModal(null)}
                  style={{ fontSize: '0.78rem', fontWeight: 700, padding: '7px 18px' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
