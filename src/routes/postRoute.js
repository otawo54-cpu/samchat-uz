const express = require('express');
const mongoose = require('mongoose');
const checkUserAuth = require('../middlewares/authMiddleware');
const Post = require('../models/postModel');
const ConnectionModel = require('../models/connectionModel');

const postRouter = express.Router();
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

postRouter.use(checkUserAuth);

postRouter.get('/feed', async (req, res) => {
  try {
    const userId = req.user._id;
    const accepted = await ConnectionModel.find({
      status: 'accepted',
      $or: [{ fromUserId: userId }, { toUserId: userId }],
    }).lean();
    const peopleIds = new Set([String(userId)]);
    accepted.forEach((connection) => {
      const otherId = String(connection.fromUserId) === String(userId)
        ? connection.toUserId
        : connection.fromUserId;
      peopleIds.add(String(otherId));
    });

    const posts = await Post.find({ userId: { $in: Array.from(peopleIds) } })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('userId', AUTHOR_FIELDS)
      .populate('comments.userId', AUTHOR_FIELDS)
      .lean();
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

postRouter.get('/explore', async (req, res) => {
  try {
    const posts = await Post.find({ userId: { $ne: req.user._id } })
      .sort({ createdAt: -1 })
      .limit(60)
      .populate('userId', AUTHOR_FIELDS)
      .populate('comments.userId', AUTHOR_FIELDS)
      .lean();
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

postRouter.get('/user/:userId', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) {
      return res.status(400).json({ message: 'Foydalanuvchi ID noto‘g‘ri.' });
    }
    const posts = await Post.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(60)
      .populate('userId', AUTHOR_FIELDS)
      .populate('comments.userId', AUTHOR_FIELDS)
      .lean();
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

postRouter.post('/', async (req, res) => {
  try {
    const { imageUrl, caption = '' } = req.body;
    if (!isValidImageSource(imageUrl)) {
      return res.status(400).json({
        message: 'Rasm havolasi yoki rasm fayli noto‘g‘ri. JPG, PNG, GIF yoki WebP tanlang.',
      });
    }
    if (typeof caption !== 'string' || caption.length > 2200) {
      return res.status(400).json({ message: 'Izoh 2200 belgidan oshmasligi kerak.' });
    }

    const post = await Post.create({
      userId: req.user._id,
      imageUrl,
      caption: caption.trim(),
    });
    const populatedPost = await Post.findById(post._id)
      .populate('userId', AUTHOR_FIELDS)
      .populate('comments.userId', AUTHOR_FIELDS)
      .lean();
    res.status(201).json({ message: 'Postingiz ulashildi.', post: populatedPost });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

postRouter.post('/:postId/like', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.postId)) {
      return res.status(400).json({ message: 'Post ID noto‘g‘ri.' });
    }
    const post = await Post.findById(req.params.postId).select('likes');
    if (!post) return res.status(404).json({ message: 'Post topilmadi.' });

    const hasLiked = post.likes.some((id) => id.equals(req.user._id));
    const update = hasLiked
      ? { $pull: { likes: req.user._id } }
      : { $addToSet: { likes: req.user._id } };
    await Post.updateOne({ _id: post._id }, update);
    const updatedPost = await Post.findById(post._id).select('likes').lean();
    res.json({ liked: !hasLiked, likes: updatedPost.likes.length });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

postRouter.post('/:postId/comments', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.postId)) {
      return res.status(400).json({ message: 'Post ID noto‘g‘ri.' });
    }
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length > 500) {
      return res.status(400).json({ message: 'Izoh 1–500 belgi bo‘lishi kerak.' });
    }

    const post = await Post.findByIdAndUpdate(
      req.params.postId,
      { $push: { comments: { userId: req.user._id, text } } },
      { new: true, runValidators: true },
    )
      .populate('comments.userId', AUTHOR_FIELDS)
      .select('comments');
    if (!post) return res.status(404).json({ message: 'Post topilmadi.' });
    res.status(201).json({
      message: 'Izoh qo‘shildi.',
      comments: post.comments,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

postRouter.delete('/:postId', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.postId)) {
      return res.status(400).json({ message: 'Post ID noto‘g‘ri.' });
    }
    const post = await Post.findOneAndDelete({
      _id: req.params.postId,
      userId: req.user._id,
    });
    if (!post) return res.status(404).json({ message: 'O‘chiriladigan postingiz topilmadi.' });
    res.json({ message: 'Post o‘chirildi.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = postRouter;
