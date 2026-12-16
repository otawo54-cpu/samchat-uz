const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const validator = require('validator');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { JWT_SECRET } = require('../config');

const userScheme = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      minLength: 3,
      maxLength: 20,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      minLength: 3,
      maxLength: 20,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error('email togri emas!');
        }
      },
    },
    password: {
      type: String,
      required: true,
      select: false,
      validate(value) {
        if (!validator.isStrongPassword(value)) {
          throw new Error('parol yetarlicha kuchli emas!');
        }
      },
    },
    age: {
      type: Number,
      min: 13,
    },
    role: {
      type: String,
    },
    about: {
      type: String,
      default: 'Foydalanuvchi haqida ma’lumot.',
    },
    avatar: {
      type: String,
      default:
        'https://img.magnific.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3383.jpg?semt=ais_hybrid&w=740&q=80',
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    skills: {
      type: [String],
    },
    gender: {
      type: String,
      required: true,
      validate(value) {
        if (!['male', 'female'].includes(value)) {
          throw new Error(
            'Jinsni tanlash majburiy. Erkak yoki ayolni tanlang.',
          );
        }
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject) {
        delete returnedObject.password;
        delete returnedObject.__v;
        return returnedObject;
      },
    },
  },
);

userScheme.methods.checkPassword = async function (password) {
  const user = this;
  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  return isPasswordCorrect;
};

userScheme.methods.getJsonWebToken = async function () {
  const user = this;
  const token = jwt.sign({ id: user._id }, JWT_SECRET, {
    expiresIn: '1d',
  });
  return token;
};

const User = mongoose.model('user', userScheme);

module.exports = { User };

