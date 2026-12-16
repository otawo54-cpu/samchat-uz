const express = require('express');
const mongoose = require('mongoose');
const checkUserAuth = require('../middlewares/authMiddleware');
const Story = require('../models/storyModel');
const ConnectionModel = require('../models/connectionModel');

const storyRouter = express.Router();
const AUTHOR_FIELDS = 'firstName lastName avatar';

function isValidImageSource(value) {
  if (typeof value !== 'string' || value.length > 7 * 1024 * 1024) return false;
  if (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch (_error) {
    return false;
  }
}

storyRouter.use(checkUserAuth);

storyRouter.get('/', async (req, res) => {
  try {
    const userId = req.user._id;
    const connections = await ConnectionModel.find({
      status: 'accepted',
      $or: [{ fromUserId: userId }, { toUserId: userId }],
    }).lean();
    const peopleIds = new Set([String(userId)]);
    connections.forEach((connection) => {
      const otherId = String(connection.fromUserId) === String(userId)
        ? connection.toUserId
        : connection.fromUserId;
      peopleIds.add(String(otherId));
    });

    const stories = await Story.find({
      userId: { $in: Array.from(peopleIds) },
      expiresAt: { $gt: new Date() },
    })
      .sort({ createdAt: 1 })
      .populate('userId', AUTHOR_FIELDS)
      .lean();
    res.json({ stories });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

storyRouter.post('/', async (req, res) => {
  try {
    const { imageUrl, caption = '' } = req.body;
    if (!isValidImageSource(imageUrl)) {
      return res.status(400).json({ message: 'Story uchun rasm tanlang yoki rasm havolasini kiriting.' });
    }
    if (typeof caption !== 'string' || caption.length > 300) {
      return res.status(400).json({ message: 'Story matni 300 belgidan oshmasligi kerak.' });
    }

    const story = await Story.create({
      userId: req.user._id,
      imageUrl,
      caption: caption.trim(),
    });
    const populatedStory = await Story.findById(story._id)
      .populate('userId', AUTHOR_FIELDS)
      .lean();
    res.status(201).json({ message: 'Story qo‘shildi. U 24 soatdan so‘ng yo‘qoladi.', story: populatedStory });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

storyRouter.delete('/:storyId', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.storyId)) {
      return res.status(400).json({ message: 'Story ID noto‘g‘ri.' });
    }
    const story = await Story.findOneAndDelete({
      _id: req.params.storyId,
      userId: req.user._id,
    });
    if (!story) return res.status(404).json({ message: 'Story topilmadi.' });
    res.json({ message: 'Story o‘chirildi.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = storyRouter;
