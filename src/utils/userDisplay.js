/**
 * Shared user initials and RWA role badge formatting helpers so Header,
 * Sidebar, and context state stay consistent without hardcoded fallbacks.
 */

const ROLE_DISPLAY_MAP = {
  rwa_president: 'President',
  president: 'President',
  rwa_vice_president: 'Vice President',
  vice_president: 'Vice President',
  vp: 'Vice President',
  rwa_general_secretary: 'General Secretary',
  general_secretary: 'General Secretary',
  rwa_joint_secretary: 'Joint Secretary',
  joint_secretary: 'Joint Secretary',
  rwa_treasurer: 'Treasurer',
  treasurer: 'Treasurer',
  rwa_joint_treasurer: 'Joint Treasurer',
  joint_treasurer: 'Joint Treasurer',
  rwa_executive_committee_member: 'Executive Member',
  rwa_managing_committee_member: 'Managing Member',
  rwa_committee_member: 'Committee Member',
  rwa_cultural_secretary: 'Cultural Secretary',
  rwa_sports_secretary: 'Sports Secretary',
  rwa_maintenance_secretary: 'Maintenance Secretary',
  rwa_womens_representative: "Women's Representative",
  rwa_senior_advisor: 'Senior Advisor',
  rwa_legal_advisor: 'Legal Advisor'
};

export function formatRwaRoleLabel(roleValue) {
  if (!roleValue || typeof roleValue !== 'string') return 'RWA Member';
  const normalized = roleValue.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (ROLE_DISPLAY_MAP[normalized]) return ROLE_DISPLAY_MAP[normalized];
  const cleaned = normalized
    .replace(/^rwa_/, '')
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return cleaned || 'RWA Member';
}

export function getUserInitials(user) {
  const customAvatar = typeof user?.avatar === 'string' ? user.avatar.trim() : '';
  if (customAvatar && customAvatar.length <= 3 && customAvatar.toUpperCase() !== 'JD') {
    return customAvatar.toUpperCase();
  }
  const source = (user?.name || user?.fullName || user?.email || 'RM').trim();
  const compact = source.replace(/[^a-zA-Z0-9]/g, '');
  if (compact.length >= 2) return compact.slice(0, 2).toUpperCase();
  if (compact.length === 1) return compact.toUpperCase();
  return 'RM';
}

export function getUserDisplayMeta(user) {
  return {
    initials: getUserInitials(user),
    roleLabel: formatRwaRoleLabel(user?.role || user?.roleTitle || user?.roleKey),
    name: user?.name || user?.email || 'RWA Member'
  };
}
