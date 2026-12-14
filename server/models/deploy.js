// Deployment.js
const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  version: { type: String, required: true },
  stage: { type: String, enum: ['Development', 'Testing', 'Staging', 'Production'], default: 'Development' },
  status: { type: String, enum: ['Success', 'Failed'], default: 'Success' },
  deployedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Deployment', deploymentSchema);