const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
  name: { type: String, required: true },
  endpointUrl: { type: String, default: '', trim: true },
  status: { type: String, enum: ['Healthy', 'Warning', 'Down'], default: 'Healthy' },
  latencyMs: { type: Number, default: null },
  statusCode: { type: Number, default: null },
  lastChecked: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Service', serviceSchema);
