const mongoose = require('mongoose');
const { Schema, ObjectId } = mongoose;

const storySchema = new Schema(
  {
    userId: { type: ObjectId, ref: 'user', required: true, index: true },
    imageUrl: { type: String, required: true, maxlength: 8 * 1024 * 1024 },
    caption: { type: String, default: '', trim: true, maxlength: 300 },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  },
  { timestamps: true },
);

storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('story', storySchema);
