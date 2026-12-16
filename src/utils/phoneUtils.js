/**
 * Shared 10-digit phone input sanitization and validation helpers.
 */

export const sanitizePhone10 = (value) =>
  String(value ?? '').replace(/\D/g, '').slice(0, 10);

export const normalizeStoredPhone10 = (value) => {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits.slice(0, 10);
};

export const isValidPhone10 = (value) =>
  String(value ?? '').replace(/\D/g, '').length === 10;

export const sanitizeIdentifierInput = (value) => {
  const str = String(value ?? '');
  return /^\d+$/.test(str) ? str.slice(0, 10) : str;
};
