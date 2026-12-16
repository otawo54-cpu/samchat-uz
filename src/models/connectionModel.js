const mongoose = require('mongoose');
const { Schema, ObjectId } = mongoose;

const ConnectionRequestSchema = new Schema(
  {
    fromUserId: {
      type: ObjectId,
      required: true,
    },
    toUserId: {
      type: ObjectId,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['followRequest', 'accepted', 'rejected', 'cancelled'],
        message: '{VALUE} holati noto‘g‘ri.',
      },
    },
  },
  {
    timestamps: true,
  },
);

// Bir juft foydalanuvchining so‘rovlarini tez qidirish uchun indeks.
ConnectionRequestSchema.index({ fromUserId: 1, toUserId: 1 });

ConnectionRequestSchema.pre('save', async function () {
  const currentRequest = this;
  if (currentRequest.fromUserId.equals(currentRequest.toUserId)) {
    throw new Error('O‘zingizga kuzatish so‘rovi yubora olmaysiz.');
  }
});

const ConnectionModel = mongoose.model('connection', ConnectionRequestSchema);
module.exports = ConnectionModel;
