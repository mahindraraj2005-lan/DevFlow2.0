require('dns').setServers(['8.8.8.8','1.1.1.1']);
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors())
app.use(express.json());

// Add these imports near the top of index.js (after express/middleware setup)
const projectRoutes = require('./server/routes/projectRoutes');
const issueRoutes = require('./server/routes/issueRoutes');
const deployRoutes = require('./server/routes/deployRoutes');
const serviceRoutes = require('./server/routes/serviceRoutes');


// Serve static files (including index.html) before route handlers
app.use(express.static(__dirname));

const logSchema = new mongoose.Schema({
  service: String,
  error: String,
  status: { type: String, default: 'open' },
  createdAt: { type: Date, default: Date.now }
});

const Log = mongoose.model('Log', logSchema);

mongoose.connect(process.env.MONGO_URI || '')
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.log(err));
  
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/logs', async (req, res) => {
  try {
    const logs = await Log.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/logs', async (req, res) => {
  try {
    const newLog = new Log(req.body);
    const savedLog = await newLog.save();
    res.status(201).json(savedLog);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Add these routes below your existing routes in index.js
app.use('/api/projects', projectRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/deployments', deployRoutes);
app.use('/api/services', serviceRoutes);



app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});