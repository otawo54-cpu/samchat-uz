const mongoose = require('mongoose');
const { Schema, ObjectId } = mongoose;

const commentSchema = new Schema(
  {
    userId: { type: ObjectId, ref: 'user', required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

const postSchema = new Schema(
  {
    userId: { type: ObjectId, ref: 'user', required: true, index: true },
    imageUrl: { type: String, required: true, maxlength: 8 * 1024 * 1024 },
    caption: { type: String, default: '', trim: true, maxlength: 2200 },
    likes: [{ type: ObjectId, ref: 'user' }],
    comments: [commentSchema],
  },
  { timestamps: true },
);

postSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('post', postSchema);
