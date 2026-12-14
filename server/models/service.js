const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
  name: { type: String, required: true },
  status: { type: String, enum: ['Healthy', 'Warning', 'Down'], default: 'Healthy' },
  lastChecked: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Service', serviceSchema);
