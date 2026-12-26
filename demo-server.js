#!/usr/bin/env node
// Demo server - starts without MongoDB, serves frontend only
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;

// Serve static frontend files
app.use(express.static('frontend'));

// Health check
app.get('/', (req, res) => {
  res.json({ 
    message: 'Vibely API is running (Demo Mode - No MongoDB)',
    mode: 'demo',
    endpoints: ['/api/auth routes would be here', '/api/users routes would be here']
  });
});

// Fallback API routes (demo)
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working, but using demo mode' });
});

app.listen(PORT, () => {
  console.log(`Vibely running in Demo Mode on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the frontend`);
  console.log('Note: Full functionality requires MongoDB connection');
});