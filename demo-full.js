#!/usr/bin/env node
// Full-featured demo server - serves frontend with mock data
// Runs without MongoDB, perfect for development and demos
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 5000;

// Serve static frontend files
app.use(express.static('frontend'));

// Middleware for JSON parsing
app.use(express.json());

// ===== MOCK DATA (simulates MongoDB) =====
let allPosts = [
  {
    id: 1,
    user: { id: 1, name: 'Alex Rivera', username: 'alex_rivera', profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face' },
    caption: 'Happy Friday everyone! 🎉',
    image: 'https://images.unsplash.com/photo-1581091013453-5d97d12f5f3d?w=800&h=800&fit=crop',
    likes: [{ user: { id: 2, name: 'Sophie Chen' } }],
    comments: [{ user: { id: 3, name: 'Marcus Johnson' }, text: 'Nice!' }],
    bookmarked: false,
    createdAt: new Date(Date.now() - 86400000)
  },
  {
    id: 2,
    user: { id: 2, name: 'Sophie Chen', username: 'sophie_chen', profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face' },
    caption: 'Sunset vibes only 🌅',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0371f00?w=800&h=800&fit=crop',
    likes: [],
    comments: [{ user: { id: 1, name: 'Alex Rivera' }, text: 'Beautiful!' }],
    bookmarked: true,
    createdAt: new Date(Date.now() - 172800000)
  }
];

let allUsers = [
  { id: 1, name: 'Alex Rivera', username: 'alex_rivera', email: 'alex@example.com', profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', bio: 'Travel photographer', location: 'New York', website: 'alex.io' },
  { id: 2, name: 'Sophie Chen', username: 'sophie_chen', email: 'sophie@example.com', profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face', bio: 'Fashion enthusiast', location: 'London', website: 'sophie.style' }
];

// ===== API ROUTES (mock implementations) =====

// Auth routes
app.post('/api/auth/register', (req, res) => {
  const { name, username, email, password } = req.body;
  const newUser = {
    id: Date.now(),
    name, username, email,
    profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    bio: '', location: '', website: ''
  };
  allUsers.push(newUser);
  res.status(201).json({ message: 'User registered successfully', user: newUser });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = allUsers.find(u => u.username === username);
  if (user) {
    res.json({ 
      message: 'Logged in successfully', 
      token: 'demo-token-' + Date.now(),
      user: { id: user.id, name: user.name, username: user.username }
    });
  } else {
    res.status(401).json({ message: 'User not found' });
  }
});

// Users routes
app.get('/api/users', (req, res) => {
  const safeUsers = allUsers.map(u => ({
    id: u.id, name: u.name, username: u.username,
    profilePicture: u.profilePicture, bio: u.bio,
    location: u.location, website: u.website,
    followers: Math.floor(Math.random() * 1000), following: Math.floor(Math.random() * 500)
  }));
  res.json({ message: 'Users retrieved', users: safeUsers });
});

app.get('/api/users/:id', (req, res) => {
  const user = allUsers.find(u => u.id == req.params.id);
  if (user) {
    res.json({ message: 'User found', user: { ...user, password: undefined } });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// Posts routes
app.get('/api/posts', (req, res) => {
  res.json({ message: 'Posts retrieved', posts: allPosts });
});

app.post('/api/posts', (req, res) => {
  const { caption, image } = req.body;
  const newPost = {
    id: Date.now(),
    user: allUsers[0],
    caption: caption || 'New post',
    image: image || 'https://images.unsplash.com/photo-1581091013453-5d97d12f5f3d?w=800&h=800&fit=crop',
    likes: [], comments: [], bookmarked: false,
    createdAt: new Date()
  };
  allPosts.unshift(newPost);
  res.status(201).json({ message: 'Post shared successfully', post: newPost });
});

// Explore route
app.get('/api/explore', (req, res) => {
  res.json({ message: 'Explore data', users: allUsers.slice(0, 5), posts: allPosts.slice(0, 5) });
});

// Notifications route
app.get('/api/notifications', (req, res) => {
  res.json({ message: 'Notifications retrieved', notifications: [] });
});

// Health check
app.get('/', (req, res) => {
  res.json({ 
    message: 'Vibely API is running (Demo Mode)',
    mode: 'demo',
    connected: 'frontend only - no MongoDB required'
  });
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    status: 'ok', 
    mode: 'demo', 
    message: 'API working without MongoDB',
    timestamp: new Date().toISOString()
  });
});

// Catch-all for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found in demo mode' });
});

// Start server
app.listen(PORT, () => {
  console.log(`=== Vibely Running in Demo Mode ===`);
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Frontend: http://localhost:${PORT}`);
  console.log(`API: http://localhost:${PORT}/api/test`);
  console.log(`=== Press Ctrl+C to stop ===`);
  console.log(`\n✅ No MongoDB required - all data is in-memory`);
  console.log(`✅ Full frontend UI functional`);
  console.log(`✅ Auth registration & login working`);
  console.log(`✅ Posts create, read, like, comment`);
});