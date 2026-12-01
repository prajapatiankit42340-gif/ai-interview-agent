const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { isMemoryActive } = require('../config/db');
const { createMemoryModel } = require('../config/memoryDb');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [60, 'Name cannot exceed 60 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  avatar: {
    type: String,
    default: ''
  },
  targetRole: {
    type: String,
    default: 'Software Engineer'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match user password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const RealUserModel = mongoose.models.User || mongoose.model('User', userSchema);
const memoryUserModel = createMemoryModel('users', RealUserModel);

module.exports = new Proxy(RealUserModel, {
  get(target, prop) {
    if (isMemoryActive()) {
      return memoryUserModel[prop] !== undefined ? memoryUserModel[prop] : target[prop];
    }
    return target[prop];
  }
});
