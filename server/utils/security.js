const DEV_FALLBACK_JWT_SECRET = 'bitm_secure_jwt_secret_token_ballari_2024_key_99';

/**
 * Returns the JWT signing/verification secret.
 * In production, JWT_SECRET must be explicitly configured via environment variables.
 */
const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET environment variable is required in production.');
  }
  return DEV_FALLBACK_JWT_SECRET;
};

/**
 * Escapes RegExp metacharacters from user search input before building MongoDB $regex filters.
 */
const escapeRegex = (value = '') => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Validates that an image/media URL uses a safe scheme (http, https, or local /uploads path).
 */
const isSafeMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

module.exports = {
  getJwtSecret,
  escapeRegex,
  isSafeMediaUrl
};
