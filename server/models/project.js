const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
  name: { type: String, required: true, uppercase: true, trim: true },
  description: { type: String, default: '' },
  repositoryUrl: { type: String, required: false },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, default: 'Active' },
  progress: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', ProjectSchema);
