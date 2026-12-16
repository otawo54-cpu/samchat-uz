const express = require('express');
const bcrypt = require('bcrypt');
const { User } = require('../models/userModel');
const validator = require('validator');

const authRouter = express.Router();
const isProduction = process.env.NODE_ENV === 'production';
// Productionda frontend (Cloudflare Pages) va backend (Render) turli domenlarda.
// Shuning uchun cookie SameSite=None va Secure bo‘lishi kerak.
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: isProduction ? 'none' : 'lax',
  secure: isProduction,
  maxAge: 24 * 60 * 60 * 1000,
};

authRouter.post('/signup', async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber, password, gender } = req.body;

    if (!firstName || !lastName || !email || !phoneNumber || !password || !gender) {
      throw new Error('Ism, familiya, email, telefon, parol va jinsni kiriting.');
    }

    if (!validator.isStrongPassword(password)) {
      throw new Error('Parol kamida 8 belgidan iborat va kuchli bo‘lishi kerak.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const checkIfUserExists = await User.findOne({ email: normalizedEmail });

    if (checkIfUserExists) {
      throw new Error('Bu email bilan foydalanuvchi allaqachon ro‘yxatdan o‘tgan.');
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = new User({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber.trim(),
      password: hashPassword,
      gender,
    });

    await user.save();

    res.status(201).json({ message: 'Ro‘yxatdan muvaffaqiyatli o‘tdingiz.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email va parolni kiriting.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Email yoki parol noto‘g‘ri.' });
    }

    const isPasswordCorrect = await user.checkPassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: 'Email yoki parol noto‘g‘ri.' });
    }

    const token = await user.getJsonWebToken();
    res.cookie('token', token, COOKIE_OPTIONS);
    res.json({ message: 'Xush kelibsiz!', user: user.toJSON() });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('token', {
    httpOnly: COOKIE_OPTIONS.httpOnly,
    sameSite: COOKIE_OPTIONS.sameSite,
    secure: COOKIE_OPTIONS.secure,
  });
  res.json({ message: 'Tizimdan chiqdingiz.' });
});

module.exports = authRouter
