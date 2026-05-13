const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  bengali:  { type: String },
  role:     { type: String, required: true },
  since:    { type: Number },
  bio:      { type: String },
  initials: { type: String },
  color:    { type: String, default: '#B8312F' },
  order:    { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Member', memberSchema);
