/**
 * Shared RWA agency status, visibility, phone formatting, and label helpers
 * used across Dashboard, RwaContext, and AgencyManagement.
 */

export const getAgencyStatus = (agency) => {
  const raw = String(agency?.agreementStatus || agency?.status || '').trim();
  if (!raw) return 'Inactive';
  const lc = raw.toLowerCase();
  if (lc === 'active' || lc === 'approved' || lc === 'registration approved') return 'Active';
  return raw;
};

/**
 * Only agencies approved/contracted for community operations should appear in RWA Portal.
 * Pending onboarding applications (e.g. Registration Submitted / Draft / Pending / Rejected)
 * must not appear as active or inactive RWA contractors.
 */
export const isContractedRwaAgency = (agency) => {
  if (!agency) return false;
  const reg = String(agency.registrationStatus || '').trim().toLowerCase();
  const agr = String(agency.agreementStatus || agency.status || '').trim().toLowerCase();
  if (['submitted', 'pending', 'draft', 'rejected'].includes(reg)) return false;
  if (
    agr.includes('submitted') ||
    agr.includes('pending') ||
    agr.includes('draft') ||
    agr.includes('rejected')
  ) {
    return false;
  }
  return true;
};

export const formatCountLabel = (count, singular, plural = `${singular}s`) => {
  const n = Number(count || 0);
  return `${n} ${n === 1 ? singular : plural}`;
};

export const formatAgencyPhone = (phone) => {
  const raw = String(phone || '').trim();
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith('91')) {
    const local = digits.slice(2);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return raw;
};
