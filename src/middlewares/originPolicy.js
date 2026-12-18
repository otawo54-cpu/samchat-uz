const LOCAL_ORIGINS = [
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5500',
  'http://localhost:5500',
  'http://127.0.0.1:7777',
  'http://localhost:7777',
];

function normalizeOrigin(origin) {
  const value = origin.trim();
  if (!value) return '';

  try {
    return new URL(value).origin;
  } catch (_error) {
    return value.replace(/\/+$/, '');
  }
}

function createAllowedOrigins(frontendOrigins = '') {
  const configuredOrigins = frontendOrigins
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  return new Set([...LOCAL_ORIGINS, ...configuredOrigins]);
}

module.exports = { createAllowedOrigins, normalizeOrigin };
