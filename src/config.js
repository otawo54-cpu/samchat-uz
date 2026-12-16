if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('Production muhitida JWT_SECRET sozlanishi shart.');
}

const JWT_SECRET =
  process.env.JWT_SECRET || 'samchat-development-secret-change-before-production';

module.exports = { JWT_SECRET };
