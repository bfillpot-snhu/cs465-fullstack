const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, trim: true, uppercase: true },
  name: { type: String, required: true, trim: true, index: true },
  length: { type: String, required: true, trim: true },
  start: { type: Date, required: true },
  resort: { type: String, required: true, trim: true },
  perPerson: { type: String, required: true, match: /^\$?\d+(?:\.\d{2})?$/ },
  image: { type: String, required: true },
  description: { type: String, required: true },
  details: { type: String }
}, { collection: 'trips' });

module.exports = mongoose.model('Trip', tripSchema);
