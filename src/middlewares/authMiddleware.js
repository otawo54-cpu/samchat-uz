const jwt = require('jsonwebtoken');
const { User } = require('../models/userModel');
const { JWT_SECRET } = require('../config');

const checkUserAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: 'Davom etish uchun tizimga kiring.' });
    }

    const decodedToken = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decodedToken.id);
    if (!user) {
      return res.status(401).json({ message: 'Foydalanuvchi sessiyasi yaroqsiz.' });
    }

    req.user = user;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: 'Sessiya muddati tugagan. Qayta kiring.' });
  }
};

module.exports = checkUserAuth;
