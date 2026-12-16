const express = require('express');
const mongoose = require('mongoose');
const checkUserAuth = require('../middlewares/authMiddleware');
const { User } = require('../models/userModel');

const userRouter = express.Router();
const PUBLIC_USER_FIELDS =
  'firstName lastName about avatar skills age role gender createdAt';

userRouter.use(checkUserAuth);

userRouter.get('/', async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select(PUBLIC_USER_FIELDS)
      .sort({ firstName: 1, lastName: 1 })
      .lean();
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bonus API: ism yoki familiya bo‘yicha qidirish.
userRouter.get('/search', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const filter = { _id: { $ne: req.user._id } };
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(safe, 'i');
      filter.$or = [{ firstName: regex }, { lastName: regex }];
    }
    const users = await User.find(filter)
      .select(PUBLIC_USER_FIELDS)
      .sort({ firstName: 1, lastName: 1 })
      .lean();
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bonus API: hali aloqada bo‘lmagan tavsiya etiladigan a’zolar.
userRouter.get('/suggestions', async (req, res) => {
  try {
    const ConnectionModel = require('../models/connectionModel');
    const userId = req.user._id;
    const active = await ConnectionModel.find({
      $or: [{ fromUserId: userId }, { toUserId: userId }],
      status: { $in: ['followRequest', 'accepted'] },
    })
      .select('fromUserId toUserId')
      .lean();
    const excludeIds = [userId];
    active.forEach((item) => {
      excludeIds.push(item.fromUserId, item.toUserId);
    });
    const users = await User.find({ _id: { $nin: excludeIds } })
      .select(PUBLIC_USER_FIELDS)
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

userRouter.get('/:userId', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) {
      return res.status(400).json({ message: 'Foydalanuvchi ID noto‘g‘ri.' });
    }
    const user = await User.findById(req.params.userId)
      .select(PUBLIC_USER_FIELDS)
      .lean();
    if (!user) {
      return res.status(404).json({ message: 'Foydalanuvchi topilmadi.' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = userRouter;
