const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  slug:        { type: String, unique: true, required: true },
  name:        { type: String, required: true },
  bengali:     { type: String },
  type:        { type: String, enum: ['cultural', 'sports'], required: true },
  date:        { type: Date, required: true },
  time:        { type: String },
  venue:       { type: String },
  description: { type: String },
  icon:        { type: String, default: 'lotus' },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
