const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema({
  title:    { type: String, required: true },
  category: { type: String, enum: ['Idol', 'Rituals', 'Cultural', 'Sports', 'Art', 'Community'], default: 'Cultural' },
  year:     { type: Number, default: () => new Date().getFullYear() },
  imageUrl: { type: String, required: true },   // /uploads/filename.jpg  OR  null for placeholder
  filename: { type: String },                   // original or stored filename
  size:     { type: Number },                   // bytes
  isPlaceholder: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Gallery', gallerySchema);
