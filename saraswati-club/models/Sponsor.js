const mongoose = require('mongoose');

const sponsorSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  tier:     { type: String, enum: ['Patron', 'Gold', 'Silver', 'Friend'], required: true },
  category: { type: String },                            // "Local business", "Bookstore"...
  website:  { type: String },
  bio:      { type: String },
  logoText: { type: String },                            // 1-3 letters used as monogram
  color:    { type: String, default: '#B8312F' },
  year:     { type: Number, default: () => new Date().getFullYear() },
  order:    { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Sponsor', sponsorSchema);
