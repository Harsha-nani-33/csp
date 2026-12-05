import crypto from 'crypto';

/**
 * Masks a 12-digit Aadhaar number as XXXX-XXXX-1234 for safe display.
 */
export function maskAadhaar(aadhaar) {
  const digits = String(aadhaar || '').replace(/\D/g, '');
  if (digits.length !== 12) return 'XXXX-XXXX-XXXX';
  return `XXXX-XXXX-${digits.slice(-4)}`;
}

/**
 * Produces a one-way salted SHA-256 digest of Aadhaar for secure verification/deduplication
 * without storing the plaintext Aadhaar number in MongoDB.
 */
export function hashAadhaar(aadhaar) {
  const digits = String(aadhaar || '').replace(/\D/g, '');
  const salt = process.env.JWT_SECRET || 'solar_scheme_aadhaar_salt';
  return crypto.createHmac('sha256', salt).update(digits).digest('hex');
}

/**
 * Generates a unique human-readable application reference ID like SOLAR-2026-482913.
 */
export function generateApplicationRef() {
  const year = new Date().getFullYear();
  const randomDigits = crypto.randomInt(100000, 999999);
  return `SOLAR-${year}-${randomDigits}`;
}
