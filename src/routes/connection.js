const express = require('express');
const mongoose = require('mongoose');
const checkUserAuth = require('../middlewares/authMiddleware');
const ConnectionModel = require('../models/connectionModel');
const { User } = require('../models/userModel');

const connectionRouter = express.Router();
const PUBLIC_USER_FIELDS =
  'firstName lastName about avatar skills age role gender createdAt';

async function getRequestList(query, personField) {
  const requests = await ConnectionModel.find(query)
    .sort({ createdAt: -1 })
    .lean();
  const personIds = requests.map((request) => request[personField]);
  const people = await User.find({ _id: { $in: personIds } })
    .select(PUBLIC_USER_FIELDS)
    .lean();
  const peopleById = new Map(people.map((person) => [String(person._id), person]));

  return requests
    .map((request) => {
      const user = peopleById.get(String(request[personField]));
      if (!user) return null;
      return {
        ...user,
        id: String(request._id),
        connectionId: String(request._id),
        status: request.status,
        createdAt: request.createdAt,
        user,
      };
    })
    .filter(Boolean);
}

connectionRouter.use(checkUserAuth);

connectionRouter.get('/summary', async (req, res) => {
  try {
    const userId = req.user._id;
    const [incoming, sent, accepted, rejected, connected] = await Promise.all([
      ConnectionModel.countDocuments({ toUserId: userId, status: 'followRequest' }),
      ConnectionModel.countDocuments({ fromUserId: userId, status: 'followRequest' }),
      ConnectionModel.countDocuments({ toUserId: userId, status: 'accepted' }),
      ConnectionModel.countDocuments({ toUserId: userId, status: 'rejected' }),
      ConnectionModel.countDocuments({
        $or: [{ fromUserId: userId }, { toUserId: userId }],
        status: 'accepted',
      }),
    ]);

    res.json({ incoming, sent, accepted, rejected, connected });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

connectionRouter.get('/requests/received', async (req, res) => {
  try {
    const requests = await getRequestList(
      { toUserId: req.user._id, status: 'followRequest' },
      'fromUserId',
    );
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

connectionRouter.get('/requests/sent', async (req, res) => {
  try {
    const requests = await getRequestList(
      { fromUserId: req.user._id, status: 'followRequest' },
      'toUserId',
    );
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Joriy foydalanuvchi qabul qilgan va rad etgan so‘rovlar.
connectionRouter.get('/accepted', async (req, res) => {
  try {
    const users = await getRequestList(
      { toUserId: req.user._id, status: 'accepted' },
      'fromUserId',
    );
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

connectionRouter.get('/rejected', async (req, res) => {
  try {
    const users = await getRequestList(
      { toUserId: req.user._id, status: 'rejected' },
      'fromUserId',
    );
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bonus API: joriy foydalanuvchining barcha qabul qilingan ulanishlari.
connectionRouter.get('/connections', async (req, res) => {
  try {
    const userId = String(req.user._id);
    const records = await ConnectionModel.find({
      $or: [{ fromUserId: userId }, { toUserId: userId }],
      status: 'accepted',
    })
      .sort({ updatedAt: -1 })
      .lean();
    const otherIds = records.map((record) =>
      String(record.fromUserId) === userId ? record.toUserId : record.fromUserId,
    );
    const people = await User.find({ _id: { $in: otherIds } })
      .select(PUBLIC_USER_FIELDS)
      .lean();
    const peopleById = new Map(people.map((person) => [String(person._id), person]));
    const users = records
      .map((record) => {
        const otherId =
          String(record.fromUserId) === userId ? record.toUserId : record.fromUserId;
        return {
          id: String(record._id),
          status: record.status,
          createdAt: record.updatedAt,
          user: peopleById.get(String(otherId)),
        };
      })
      .filter((record) => record.user);

    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bonus API: meni kuzatayotganlar (qabul qilingan, men qabul qilganlar).
connectionRouter.get('/followers', async (req, res) => {
  try {
    const users = await getRequestList(
      { toUserId: req.user._id, status: 'accepted' },
      'fromUserId',
    );
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bonus API: men kuzatayotganlar (so‘rovim qabul qilinganlar).
connectionRouter.get('/following', async (req, res) => {
  try {
    const users = await getRequestList(
      { fromUserId: req.user._id, status: 'accepted' },
      'toUserId',
    );
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bonus API: mavjud aloqani uzish (unfollow).
connectionRouter.delete('/connections/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: 'Foydalanuvchi ID noto‘g‘ri.' });
    }
    const record = await ConnectionModel.findOne({
      status: 'accepted',
      $or: [
        { fromUserId: req.user._id, toUserId: userId },
        { fromUserId: userId, toUserId: req.user._id },
      ],
    });
    if (!record) {
      return res.status(404).json({ message: 'Bunday aloqa topilmadi.' });
    }
    record.status = 'cancelled';
    await record.save();
    res.json({ message: 'Aloqa uzildi.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

connectionRouter.post('/request/:status/:toUserId', async (req, res) => {
  try {
    const fromUserId = req.user._id;
    const toUserId = req.params.toUserId;
    const { status } = req.params;

    if (status !== 'followRequest') {
      return res.status(400).json({ message: 'So‘rov holati noto‘g‘ri.' });
    }
    if (!mongoose.isValidObjectId(toUserId)) {
      return res.status(400).json({ message: 'Foydalanuvchi ID noto‘g‘ri.' });
    }

    const recipient = await User.findById(toUserId).select(PUBLIC_USER_FIELDS);
    if (!recipient) {
      return res.status(404).json({ message: 'Foydalanuvchi topilmadi.' });
    }

    const existingActiveRequest = await ConnectionModel.findOne({
      status: { $in: ['followRequest', 'accepted'] },
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    });
    if (existingActiveRequest) {
      return res.status(409).json({
        message:
          existingActiveRequest.status === 'accepted'
            ? 'Siz bu foydalanuvchi bilan allaqachon ulangansiz.'
            : 'Bu foydalanuvchilar orasida kutilayotgan so‘rov bor.',
      });
    }

    const request = await ConnectionModel.create({
      fromUserId,
      toUserId,
      status,
    });
    res.status(201).json({
      message: recipient.firstName + ' ga kuzatish so‘rovi yuborildi.',
      request: { id: String(request._id), status: request.status },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

async function decideRequest(req, res, connectionId, status) {
  try {
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Faqat qabul qilish yoki rad etish mumkin.' });
    }
    if (!mongoose.isValidObjectId(connectionId)) {
      return res.status(400).json({ message: 'So‘rov ID noto‘g‘ri.' });
    }

    const request = await ConnectionModel.findOne({
      _id: connectionId,
      toUserId: req.user._id,
      status: 'followRequest',
    });
    if (!request) {
      return res.status(404).json({ message: 'Kutilayotgan so‘rov topilmadi.' });
    }

    request.status = status;
    await request.save();
    res.json({
      message: status === 'accepted' ? 'So‘rov qabul qilindi.' : 'So‘rov rad etildi.',
      status: request.status,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

connectionRouter.post('/requests/:connectionId/:status', (req, res) =>
  decideRequest(req, res, req.params.connectionId, req.params.status),
);

// Eski endpointlar boshqa kodlar bilan moslik uchun saqlanadi.
connectionRouter.post('/receive/:status/:connectionId', (req, res) =>
  decideRequest(req, res, req.params.connectionId, req.params.status),
);
connectionRouter.post('/recieve/:status/:connectionId', (req, res) =>
  decideRequest(req, res, req.params.connectionId, req.params.status),
);

connectionRouter.delete('/requests/:connectionId', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.connectionId)) {
      return res.status(400).json({ message: 'So‘rov ID noto‘g‘ri.' });
    }
    const request = await ConnectionModel.findOne({
      _id: req.params.connectionId,
      fromUserId: req.user._id,
      status: 'followRequest',
    });
    if (!request) {
      return res.status(404).json({ message: 'Bekor qilinadigan so‘rov topilmadi.' });
    }

    request.status = 'cancelled';
    await request.save();
    res.json({ message: 'Kuzatish so‘rovi bekor qilindi.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = connectionRouter;
