const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

/**
 * Format an ISO or parseable date-time value into 12-hour format (e.g. "Dec 12, 2026, 1:07 PM").
 * Date-only strings ("YYYY-MM-DD") are formatted without an invented time ("Dec 12, 2026").
 * Returns '-' when empty, or the original string if it cannot be parsed as a valid date.
 */
export const formatDateTime12h = (val) => {
  if (!val) return '-';
  const raw = String(val).trim();

  // Preserve date-only YYYY-MM-DD values without timezone-shifting midnight to local AM/PM
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    const monthIdx = Number(m) - 1;
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${MONTH_NAMES_SHORT[monthIdx]} ${d}, ${y}`;
    }
  }

  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

/**
 * Convert 24-hour times inside a string or time slot (e.g. "09:00 - 17:00" or "14:30")
 * into 12-hour format (e.g. "9:00 AM - 5:00 PM" or "2:30 PM").
 * Strings already using AM/PM are returned unchanged.
 */
export const formatTimeRange12h = (val) => {
  if (!val) return '-';
  const str = String(val);
  if (/\b(?:am|pm)\b/i.test(str)) return str;
  return str.replace(/\b([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?\b/g, (_, hStr, mStr) => {
    const h24 = Number(hStr);
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${mStr} ${period}`;
  });
};
