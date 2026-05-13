const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true },
  email:   { type: String, required: true, lowercase: true, trim: true },
  phone:   { type: String, trim: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  eventName: { type: String },  // denormalised for quick listing
  message: { type: String, trim: true },
  status:  { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'confirmed' },
}, { timestamps: true });

registrationSchema.index({ email: 1, eventId: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
