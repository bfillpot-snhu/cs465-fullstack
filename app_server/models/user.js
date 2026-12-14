const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  hash: { type: String, required: true, select: false },
  salt: { type: String, required: true, select: false },
  role: { type: String, required: true, enum: ['admin'], default: 'admin' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
