/**
 * Zero-404, trade-matched SVG placeholder artwork for service request categories.
 * Avoids broken external URLs and mismatched stock photos (e.g. kitchen images).
 */

const CATEGORY_THEMES = {
  electrical: {
    label: 'ELECTRICAL',
    sub: 'Lighting & Distribution',
    bg1: '#FEF3C7',
    bg2: '#FDE68A',
    accent: '#D97706',
    dark: '#78350F',
    icon: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#D97706" stroke="#78350F" stroke-width="1.5" stroke-linejoin="round"/>'
  },
  lifts: {
    label: 'LIFT & ELEVATOR',
    sub: 'Cab & Hoistway Maintenance',
    bg1: '#DBEAFE',
    bg2: '#BFDBFE',
    accent: '#2563EB',
    dark: '#1E3A8A',
    icon: '<rect x="5" y="3" width="14" height="18" rx="2" fill="none" stroke="#1E3A8A" stroke-width="1.8"/><line x1="12" y1="3" x2="12" y2="21" stroke="#2563EB" stroke-width="1.5"/><path d="M8.5 10l-1.5-2 1.5-2M15.5 14l1.5 2-1.5 2" stroke="#1E3A8A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
  },
  plumbing: {
    label: 'PLUMBING & WATER',
    sub: 'Pipelines, Valves & Drainage',
    bg1: '#CFFAFE',
    bg2: '#A5F3FC',
    accent: '#0891B2',
    dark: '#164E63',
    icon: '<path d="M12 2.5C12 2.5 6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5z" fill="#0891B2" stroke="#164E63" stroke-width="1.5"/>'
  },
  generator: {
    label: 'GENERATOR / DG SET',
    sub: 'Backup Power & AMF Panel',
    bg1: '#EDE9FE',
    bg2: '#DDD6FE',
    accent: '#7C3AED',
    dark: '#4C1D95',
    icon: '<rect x="3" y="7" width="18" height="11" rx="2" fill="none" stroke="#4C1D95" stroke-width="1.8"/><path d="M10 10l-2 3h3l-1 3 3-3h-3l1-3z" fill="#7C3AED"/><line x1="7" y1="5" x2="7" y2="7" stroke="#4C1D95" stroke-width="2"/><line x1="17" y1="5" x2="17" y2="7" stroke="#4C1D95" stroke-width="2"/>'
  },
  fire: {
    label: 'FIRE SAFETY',
    sub: 'Hydrants, Alarms & Sprinklers',
    bg1: '#FFEDD5',
    bg2: '#FED7AA',
    accent: '#EA580C',
    dark: '#7C2D12',
    icon: '<path d="M12 2c2 3 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.2-4.5 2.5-6 .2 1.8 1 2.8 2 3.2C11.2 6.8 11.4 4.2 12 2z" fill="#EA580C" stroke="#7C2D12" stroke-width="1.4"/>'
  },
  security: {
    label: 'SECURITY & CCTV',
    sub: 'Access Control & Surveillance',
    bg1: '#E0E7FF',
    bg2: '#C7D2FE',
    accent: '#4F46E5',
    dark: '#312E81',
    icon: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" fill="none" stroke="#312E81" stroke-width="1.8"/><path d="M9.5 12l1.8 1.8 3.5-3.8" fill="none" stroke="#4F46E5" stroke-width="1.8" stroke-linecap="round"/>'
  },
  pool: {
    label: 'SWIMMING POOL',
    sub: 'Filtration & Deck Upkeep',
    bg1: '#E0F2FE',
    bg2: '#BAE6FD',
    accent: '#0284C7',
    dark: '#0C4A6E',
    icon: '<path d="M3 16c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0M3 12c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0" fill="none" stroke="#0284C7" stroke-width="1.8" stroke-linecap="round"/>'
  },
  garden: {
    label: 'GARDEN & PARKS',
    sub: 'Landscaping & Common Grounds',
    bg1: '#DCFCE7',
    bg2: '#BBF7D0',
    accent: '#16A34A',
    dark: '#14532D',
    icon: '<path d="M12 21v-8M12 13c-4 0-6-3-6-6 3 0 6 2 6 6zM12 13c4 0 6-3 6-6-3 0-6 2-6 6z" fill="none" stroke="#14532D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  gym: {
    label: 'GYM & CLUBHOUSE',
    sub: 'Fitness & Recreation Facility',
    bg1: '#F3E8FF',
    bg2: '#E9D5FF',
    accent: '#9333EA',
    dark: '#581C87',
    icon: '<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" fill="none" stroke="#581C87" stroke-width="1.9" stroke-linecap="round"/>'
  },
  parking: {
    label: 'PARKING & EV',
    sub: 'Basement Bays & Barrier Sensors',
    bg1: '#F1F5F9',
    bg2: '#CBD5E1',
    accent: '#334155',
    dark: '#0F172A',
    icon: '<rect x="5" y="4" width="14" height="16" rx="2" fill="none" stroke="#0F172A" stroke-width="1.8"/><path d="M9.5 16V8h3.5a2.5 2.5 0 0 1 0 5H9.5" fill="none" stroke="#334155" stroke-width="1.8" stroke-linecap="round"/>'
  },
  cleaning: {
    label: 'CLEANING & WASTE',
    sub: 'Housekeeping & Common Areas',
    bg1: '#ECFDF5',
    bg2: '#A7F3D0',
    accent: '#059669',
    dark: '#064E3B',
    icon: '<path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" fill="#059669" stroke="#064E3B" stroke-width="1.4"/>'
  },
  default: {
    label: 'FACILITY SERVICE',
    sub: 'Community Operations & Upkeep',
    bg1: '#F1F5F9',
    bg2: '#E2E8F0',
    accent: '#475569',
    dark: '#1E293B',
    icon: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.4 1.4 0 0 0 2 2l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2 2.3-2.3z" fill="none" stroke="#1E293B" stroke-width="1.8" stroke-linejoin="round"/>'
  }
};

const pickThemeKey = (category = '') => {
  const c = String(category || '').toLowerCase();
  if (c.includes('lift') || c.includes('elevator')) return 'lifts';
  if (c.includes('elect') || c.includes('light') || c.includes('power') || c.includes('hvac') || c.includes('ac')) return 'electrical';
  if (c.includes('plumb') || c.includes('water') || c.includes('stp') || c.includes('wtp') || c.includes('pump')) return 'plumbing';
  if (c.includes('dg') || c.includes('generator')) return 'generator';
  if (c.includes('fire')) return 'fire';
  if (c.includes('secur') || c.includes('cctv') || c.includes('intercom') || c.includes('access') || c.includes('it')) return 'security';
  if (c.includes('pool')) return 'pool';
  if (c.includes('parking') || c.includes('ev charging')) return 'parking';
  if (c.includes('garden') || c.includes('park') || c.includes('landscap')) return 'garden';
  if (c.includes('gym') || c.includes('club') || c.includes('sport') || c.includes('event') || c.includes('hall')) return 'gym';
  if (c.includes('clean') || c.includes('housekeep') || c.includes('waste') || c.includes('pest')) return 'cleaning';
  return 'default';
};

export const getCategoryPlaceholderPhoto = (category = '') => {
  const key = pickThemeKey(category);
  const t = CATEGORY_THEMES[key] || CATEGORY_THEMES.default;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" width="800" height="320">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${t.bg1}"/>
        <stop offset="100%" stop-color="${t.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="320" fill="url(#g)"/>
    <g stroke="${t.accent}" stroke-opacity="0.14" stroke-width="1">
      <line x1="0" y1="80" x2="800" y2="80"/><line x1="0" y1="160" x2="800" y2="160"/><line x1="0" y1="240" x2="800" y2="240"/>
      <line x1="160" y1="0" x2="160" y2="320"/><line x1="320" y1="0" x2="320" y2="320"/><line x1="480" y1="0" x2="480" y2="320"/><line x1="640" y1="0" x2="640" y2="320"/>
    </g>
    <circle cx="400" cy="128" r="56" fill="#FFFFFF" fill-opacity="0.92" stroke="${t.accent}" stroke-opacity="0.35" stroke-width="2"/>
    <g transform="translate(376,104) scale(2)">${t.icon}</g>
    <text x="400" y="218" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="2" fill="${t.dark}">${t.label.replace(/&/g, '&amp;')}</text>
    <text x="400" y="246" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" fill="${t.accent}">${t.sub.replace(/&/g, '&amp;')}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
