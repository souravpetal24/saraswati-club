const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: true, lowercase: true, trim: true },
  phone:     { type: String, trim: true },
  amount:    { type: Number, required: true, min: 1 },
  currency:  { type: String, default: 'INR' },
  tier:      { type: String },                    // computed from amount
  message:   { type: String, trim: true },
  anonymous: { type: Boolean, default: false },
  status:    { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  receipt:   { type: String },                    // generated receipt number
}, { timestamps: true });

donationSchema.pre('save', function (next) {
  if (!this.tier && this.amount) {
    if (this.amount >= 11001)      this.tier = 'Maecenas';
    else if (this.amount >= 5001)  this.tier = 'Patron';
    else if (this.amount >= 2501)  this.tier = 'Benefactor';
    else if (this.amount >= 1001)  this.tier = 'Friend';
    else                            this.tier = 'Supporter';
  }
  if (!this.receipt) {
    this.receipt = 'BS-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  }
  next();
});

module.exports = mongoose.model('Donation', donationSchema);
