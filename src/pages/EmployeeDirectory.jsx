import React, { useState, useMemo } from 'react';
import { useRwa } from '../context/RwaContext';
import { Modal } from '../components/CommonUI';
import {
  Phone,
  Mail,
  Search,
  UserPlus,
  Edit3,
  Trash2,
  Copy,
  Check,
  User
} from 'lucide-react';

const RWA_ROLES = [
  'President',
  'Vice President',
  'General Secretary',
  'Joint Secretary',
  'Treasurer',
  'Joint Treasurer',
  'Executive Committee Member',
  'Managing Committee Member',
  'Committee Member',
  'Cultural Secretary',
  'Sports Secretary',
  'Maintenance Secretary',
  "Women's Representative",
  'Senior Advisor',
  'Legal Advisor'
];

// Exact Palette from user reference image
const ROLE_THEME = {
  president: { color: '#1E2D4A', roleTitle: 'President' },
  'vice president': { color: '#5B739E', roleTitle: 'Vice President' },
  vice_president: { color: '#5B739E', roleTitle: 'Vice President' },
  'general secretary': { color: '#7C78B8', roleTitle: 'General Secretary' },
  secretary: { color: '#7C78B8', roleTitle: 'General Secretary' },
  'joint secretary': { color: '#6366F1', roleTitle: 'Joint Secretary' },
  treasurer: { color: '#ECA257', roleTitle: 'Treasurer' },
  'joint treasurer': { color: '#D97706', roleTitle: 'Joint Treasurer' },
  'executive committee member': { color: '#649E8D', roleTitle: 'Executive Committee Member' },
  executive: { color: '#649E8D', roleTitle: 'Executive Committee Member' },
  'managing committee member': { color: '#0D9488', roleTitle: 'Managing Committee Member' },
  'committee member': { color: '#0891B2', roleTitle: 'Committee Member' },
  'cultural secretary': { color: '#EC4899', roleTitle: 'Cultural Secretary' },
  'sports secretary': { color: '#2563EB', roleTitle: 'Sports Secretary' },
  'maintenance secretary': { color: '#EA580C', roleTitle: 'Maintenance Secretary' },
  "women's representative": { color: '#9333EA', roleTitle: "Women's Representative" },
  'senior advisor': { color: '#475569', roleTitle: 'Senior Advisor' },
  'legal advisor': { color: '#334155', roleTitle: 'Legal Advisor' }
};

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

const getRoleTheme = (roleStr = '') => {
  const normalized = roleStr.trim().toLowerCase();
  if (ROLE_THEME[normalized]) return ROLE_THEME[normalized];
  if (normalized.includes('president') && !normalized.includes('vice')) {
    return { color: '#1E2D4A', roleTitle: roleStr || 'President' };
  }
  if (normalized.includes('vice president') || normalized.includes('vice_president')) {
    return { color: '#5B739E', roleTitle: roleStr || 'Vice President' };
  }
  if (normalized.includes('secretary')) {
    return { color: '#7C78B8', roleTitle: roleStr || 'Secretary' };
  }
  if (normalized.includes('treasurer')) {
    return { color: '#ECA257', roleTitle: roleStr || 'Treasurer' };
  }
  if (normalized.includes('executive') || normalized.includes('society') || normalized.includes('community')) {
    return { color: '#649E8D', roleTitle: roleStr || 'Executive' };
  }
  if (normalized.includes('manager') || normalized.includes('admin')) {
    return { color: '#2563EB', roleTitle: roleStr };
  }
  if (normalized.includes('supervisor') || normalized.includes('lead') || normalized.includes('head')) {
    return { color: '#0891B2', roleTitle: roleStr };
  }
  return {
    color: '#475569',
    roleTitle: roleStr || 'Member'
  };
};

export const UsersDirectory = () => {
  const {
    councilUsers = [],
    apartments = [],
    selectedApartment,
    addCouncilUser,
    updateCouncilUser,
    deleteCouncilUser,
    showToast
  } = useRwa();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAptTab, setSelectedAptTab] = useState('Golden Apartment');
  const [copiedId, setCopiedId] = useState(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // New User Form State
  const [newUser, setNewUser] = useState({
    name: '',
    role: 'Executive Committee Member',
    phone: '',
    email: '',
    image: '',
    tower: 'Golden Apartment',
    flat: 'T1-101',
    term: '2026 - 2028'
  });

  const apartmentTabs = useMemo(() => {
    const names = apartments.map((a) => a.name).filter(Boolean);
    return names.length > 0 ? names : ['Golden Apartment', 'Silver Apartment', 'Platinum Apartment'];
  }, [apartments]);

  // Filtered users based on apartment tab & search, sorted in hierarchy order from President onwards
  const filteredUsers = useMemo(() => {
    return [...councilUsers]
      .filter((u) => {
        const matchesApt = selectedAptTab === 'All' || !u.tower || u.tower === selectedAptTab;
        const term = searchTerm.toLowerCase();
        const matchesSearch =
          !searchTerm ||
          (u.name || '').toLowerCase().includes(term) ||
          (u.role || '').toLowerCase().includes(term) ||
          (u.phone || '').toLowerCase().includes(term) ||
          (u.email || '').toLowerCase().includes(term);
        return matchesApt && matchesSearch;
      })
      .sort((a, b) => getRoleHierarchyRank(a.role) - getRoleHierarchyRank(b.role));
  }, [councilUsers, selectedAptTab, searchTerm]);

  // Extract tiers: President (1), Vice President (2), General Secretary (3), Joint Secretary (4), Treasurer (5)
  const president = useMemo(
    () => filteredUsers.find((u) => getRoleHierarchyRank(u.role) === 1),
    [filteredUsers]
  );

  const vicePresident = useMemo(
    () => filteredUsers.find((u) => getRoleHierarchyRank(u.role) === 2),
    [filteredUsers]
  );

  const executive = useMemo(
    () => filteredUsers.find((u) => getRoleHierarchyRank(u.role) === 3),
    [filteredUsers]
  );

  const secretary = useMemo(
    () => filteredUsers.find((u) => getRoleHierarchyRank(u.role) === 4),
    [filteredUsers]
  );

  const treasurer = useMemo(
    () => filteredUsers.find((u) => getRoleHierarchyRank(u.role) === 5),
    [filteredUsers]
  );

  // Remaining users if any extra are added
  const otherUsers = useMemo(() => {
    const knownIds = new Set([
      president?.id,
      vicePresident?.id,
      executive?.id,
      secretary?.id,
      treasurer?.id
    ].filter(Boolean));
    return filteredUsers.filter((u) => !knownIds.has(u.id));
  }, [filteredUsers, president, vicePresident, executive, secretary, treasurer]);

  const copyToClipboard = (text, id) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    if (showToast) showToast(`Copied: ${text}`, 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newUser.name.trim() || !newUser.phone.trim() || !newUser.email.trim()) {
      alert('Please fill out Name, Phone Number, and Email.');
      return;
    }

    const defaultAvatars = {
      President: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&auto=format&fit=crop&q=80',
      'Vice President': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80',
      Executive: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&auto=format&fit=crop&q=80',
      Secretary: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&auto=format&fit=crop&q=80',
      Treasurer: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=240&auto=format&fit=crop&q=80'
    };

    const finalImage = newUser.image.trim() || defaultAvatars[newUser.role] || defaultAvatars.Executive;

    addCouncilUser({
      ...newUser,
      image: finalImage
    });

    setIsAddModalOpen(false);
    setNewUser({
      name: '',
      role: 'Executive',
      phone: '',
      email: '',
      image: '',
      tower: 'Golden Tower 1',
      flat: 'GT1-101',
      term: '2025 - 2027'
    });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    updateCouncilUser(editingUser.id, editingUser);
    setEditingUser(null);
  };

  const getInitials = (name = '') => {
    return name
      .replace(/Col\.|Dr\.|Mr\.|Mrs\./g, '')
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  // Render an individual card matching the user's reference image exactly
  const renderExactCard = (user) => {
    if (!user) return null;
    const theme = getRoleTheme(user.role);

    return (
      <div key={user.id} className="exact-tree-card">
        {/* Top Colored Accent Stripe */}
        <div
          className="exact-tree-top-stripe"
          style={{ backgroundColor: theme.color }}
        />

        {/* Card Body: Round Avatar + Name & Contacts */}
        <div className="exact-tree-body">
          {/* Avatar */}
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="exact-tree-avatar"
              onError={(e) => {
                e.target.style.display = 'none';
                if (e.target.nextSibling) {
                  e.target.nextSibling.style.display = 'flex';
                }
              }}
            />
          ) : null}
          <div
            className="exact-tree-avatar-fallback"
            style={{
              display: user.image ? 'none' : 'flex',
              backgroundColor: theme.color
            }}
          >
            {getInitials(user.name)}
          </div>

          {/* Details */}
          <div className="exact-tree-info">
            <div className="exact-tree-name">{user.name}</div>

            {/* Phone */}
            {user.phone ? (
              <a
                href={`tel:${user.phone.replace(/\s+/g, '')}`}
                className="exact-tree-contact"
                title="Click to call"
              >
                <Phone size={13} style={{ color: '#94A3B8', flexShrink: 0 }} />
                <span>{user.phone}</span>
              </a>
            ) : (
              <div className="exact-tree-contact">
                <Phone size={13} style={{ color: '#94A3B8', flexShrink: 0 }} />
                <span>-</span>
              </div>
            )}

            {/* Email */}
            {user.email ? (
              <a
                href={`mailto:${user.email}`}
                className="exact-tree-contact"
                title="Click to email"
              >
                <Mail size={13} style={{ color: '#94A3B8', flexShrink: 0 }} />
                <span>{user.email}</span>
              </a>
            ) : (
              <div className="exact-tree-contact">
                <Mail size={13} style={{ color: '#94A3B8', flexShrink: 0 }} />
                <span>-</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Role Pill Button */}
        <div className="exact-tree-pill-container">
          <div
            className="exact-tree-role-pill"
            style={{ backgroundColor: theme.color }}
          >
            {theme.roleTitle}
          </div>
        </div>

        {/* Hover Action Bar */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            display: 'flex',
            gap: '6px',
            opacity: 0.85
          }}
        >
          <button
            onClick={() => setEditingUser(user)}
            title="Edit member"
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-card-solid)',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Edit3 size={12} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Top Header & Toolbar (No Sub-headings, No Count Cards) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        paddingBottom: '4px'
      }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '360px' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
          <input
            type="text"
            className="form-control"
            placeholder="Search hierarchy members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              paddingLeft: '38px',
              height: '38px',
              fontSize: '0.875rem',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-card-solid)',
              borderColor: 'var(--border-color)'
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {apartmentTabs.map((aptName) => (
            <button
              key={aptName}
              type="button"
              onClick={() => setSelectedAptTab(aptName)}
              className={`btn btn-sm ${selectedAptTab === aptName ? 'btn-primary' : 'btn-secondary'}`}
            >
              {aptName}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedAptTab('All')}
            className={`btn btn-sm ${selectedAptTab === 'All' ? 'btn-primary' : 'btn-secondary'}`}
          >
            All Apartments
          </button>
        </div>

        <button
          className="btn btn-primary btn-sm"
          onClick={() => setIsAddModalOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '9px 18px',
            borderRadius: '10px',
            fontWeight: 700,
            boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)'
          }}
        >
          <UserPlus size={16} /> Add Member
        </button>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="empty-state" style={{ padding: '48px 24px' }}>
          <div className="empty-state-icon">
            <User size={28} />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>No users match your search</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '16px' }}>
            Try searching by another name, role, phone number, or email.
          </p>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setSearchTerm('')}
          >
            Reset Search
          </button>
        </div>
      ) : (
        /* EXACT REFERENCE TREE STRUCTURE */
        <div className="exact-tree-wrapper">
          {/* LEVEL 1: PRESIDENT (Centered) */}
          {president && (
            <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
              {renderExactCard(president)}
            </div>
          )}

          {/* CONNECTOR 1: Vertical Arrow from President to Vice President */}
          {president && vicePresident && (
            <div className="exact-tree-connector-single">
              <svg width="24" height="48" viewBox="0 0 24 48" style={{ display: 'block' }}>
                <line x1="12" y1="0" x2="12" y2="40" stroke="#94A3B8" strokeWidth="2" />
                <polygon points="7,40 17,40 12,47" fill="#94A3B8" />
              </svg>
            </div>
          )}

          {/* LEVEL 2: VICE PRESIDENT (Centered) */}
          {vicePresident && (
            <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
              {renderExactCard(vicePresident)}
            </div>
          )}

          {/* CONNECTOR 2: Branching Arrow Lines from Vice President (or President) to Executive, Secretary, Treasurer */}
          {(vicePresident || president) && (executive || secretary || treasurer) && (
            <div
              style={{
                width: '100%',
                maxWidth: '1032px',
                height: '54px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                margin: '0 auto'
              }}
            >
              <svg
                width="1032"
                height="54"
                viewBox="0 0 1032 54"
                style={{ width: '100%', height: '54px', display: 'block' }}
              >
                {/* Vertical line dropping from Vice President bottom center (516, 0) */}
                <line x1="516" y1="0" x2="516" y2="24" stroke="#94A3B8" strokeWidth="2" />

                {/* Horizontal branch line spanning left (160) to right (872) */}
                <line x1="160" y1="24" x2="872" y2="24" stroke="#94A3B8" strokeWidth="2" />

                {/* Drop 1 to Left Card (Executive) at 160 */}
                <line x1="160" y1="24" x2="160" y2="46" stroke="#94A3B8" strokeWidth="2" />
                <polygon points="155,46 165,46 160,53" fill="#94A3B8" />

                {/* Drop 2 to Center Card (Secretary) at 516 */}
                <line x1="516" y1="24" x2="516" y2="46" stroke="#94A3B8" strokeWidth="2" />
                <polygon points="511,46 521,46 516,53" fill="#94A3B8" />

                {/* Drop 3 to Right Card (Treasurer) at 872 */}
                <line x1="872" y1="24" x2="872" y2="46" stroke="#94A3B8" strokeWidth="2" />
                <polygon points="867,46 877,46 872,53" fill="#94A3B8" />
              </svg>
            </div>
          )}

          {/* LEVEL 3: 3 CARDS SIDE BY SIDE (Executive, Secretary, Treasurer) */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'stretch',
              gap: '36px',
              width: '100%',
              maxWidth: '1032px',
              flexWrap: 'wrap'
            }}
          >
            {executive && renderExactCard(executive)}
            {secretary && renderExactCard(secretary)}
            {treasurer && renderExactCard(treasurer)}
          </div>

          {/* ANY EXTRA USERS (if custom added) */}
          {otherUsers.length > 0 && (
            <div style={{ marginTop: '36px', width: '100%', maxWidth: '1032px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '24px',
                  flexWrap: 'wrap'
                }}
              >
                {otherUsers.map((u) => renderExactCard(u))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Member Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Council Member"
      >
        <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="form-label" style={{ fontWeight: 600 }}>Full Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Sneha Patel"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="form-label" style={{ fontWeight: 600 }}>Hierarchy Role *</label>
            <select
              className="form-control"
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              {RWA_ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="form-label" style={{ fontWeight: 600 }}>Phone Number *</label>
              <input
                type="text"
                className="form-control"
                placeholder="+91 98765 00000"
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label" style={{ fontWeight: 600 }}>Email Address *</label>
              <input
                type="email"
                className="form-control"
                placeholder="name@example.com"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-label" style={{ fontWeight: 600 }}>Profile Image URL</label>
            <input
              type="url"
              className="form-control"
              placeholder="https://images.unsplash.com/... (Leave blank for default)"
              value={newUser.image}
              onChange={(e) => setNewUser({ ...newUser, image: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              Save Member
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      {editingUser && (
        <Modal
          isOpen={Boolean(editingUser)}
          onClose={() => setEditingUser(null)}
          title={`Edit Details: ${editingUser.name}`}
        >
          <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label className="form-label" style={{ fontWeight: 600 }}>Full Name</label>
              <input
                type="text"
                className="form-control"
                value={editingUser.name}
                onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600 }}>Hierarchy Role</label>
              <select
                className="form-control"
                value={editingUser.role}
                onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
              >
                {RWA_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="form-label" style={{ fontWeight: 600 }}>Phone Number</label>
                <input
                  type="text"
                  className="form-control"
                  value={editingUser.phone}
                  onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="form-label" style={{ fontWeight: 600 }}>Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600 }}>Profile Image URL</label>
              <input
                type="url"
                className="form-control"
                value={editingUser.image || ''}
                onChange={(e) => setEditingUser({ ...editingUser, image: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ color: 'var(--error)' }}
                onClick={() => {
                  if (window.confirm(`Remove ${editingUser.name} from the hierarchy?`)) {
                    deleteCouncilUser(editingUser.id);
                    setEditingUser(null);
                  }
                }}
              >
                <Trash2 size={14} style={{ marginRight: '6px' }} /> Remove Member
              </button>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingUser(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  Update
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export const EmployeeDirectory = UsersDirectory;
export default UsersDirectory;
