const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// @route   GET /api/explore
// @desc    Get explore/trending posts
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('user', 'name username profilePicture')
      .lean();

    // Get some suggested users
    const suggestedUsers = await User.find()
      .select('-password -profilePicture -coverImage')
      .limit(5);

    res.json({
      message: 'Explore data retrieved successfully',
      posts,
      suggestedUsers
    });
  } catch (error) {
    console.error('Explore error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/search
// @desc    Search users and posts
// @access  Private
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    // Search users
    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { username: { $regex: q, $options: 'i' } }
      ]
    }).select('-password').limit(10);

    // Search posts
    const posts = await Post.find({
      $or: [
        { caption: { $regex: q, $options: 'i' } },
        { hashtags: { $regex: q, $options: 'i' } }
      ]
    }).populate('user', 'name username profilePicture')
      .limit(10);

    res.json({
      message: 'Search results retrieved successfully',
      users,
      posts
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;