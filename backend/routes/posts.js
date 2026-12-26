const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// @route   GET /api/posts
// @desc    Get all posts (from followed users + own)
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get current user and their following list
    const user = await User.findById(userId).populate('following', '_id');

    // Build query to get posts from followed users and current user
    const followingIds = user.following.map(f => f._id);
    followingIds.push(userId);

    const posts = await Post.find({ user: { $in: followingIds } })
      .sort({ createdAt: -1 })
      .populate('user', 'name username profilePicture')
      .populate('likes', 'username profilePicture')
      .lean();

    res.json({
      message: 'Posts retrieved successfully',
      posts
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/posts
// @desc    Create a new post
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { caption, image, hashtags } = req.body;
    const userId = req.user.userId;

    // Parse hashtags
    const tagArray = hashtags
      ? hashtags.split(',').map(tag => tag.trim().replace(/#/g, '').toLowerCase()).filter(tag => tag.length > 0)
      : [];

    const post = new Post({
      user: userId,
      caption: caption || '',
      image: image || '',
      hashtags: tagArray
    });

    await post.save();

    // Populate user info
    await post.populate('user', 'name username profilePicture');

    res.status(201).json({
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/posts/:id
// @desc    Get single post
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'name username profilePicture bio')
      .populate('likes', 'username profilePicture')
      .populate({
        path: 'comments',
        populate: {
          path: 'user',
          select: 'name username profilePicture'
        }
      })
      .lean();

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.json({
      message: 'Post retrieved successfully',
      post
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/posts/:id
// @desc    Update a post
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { caption } = req.body;
    const userId = req.user.userId;

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check authorization - only post owner can edit
    if (post.user.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    post.caption = caption !== undefined ? caption : post.caption;
    await post.save();

    res.json({
      message: 'Post updated successfully',
      post
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check authorization - only post owner can delete
    if (post.user.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await post.deleteOne();

    res.json({
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/posts/:id/like
// @desc    Like/unlike a post
// @access  Private
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const userId = req.user.userId;

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if already liked
    const alreadyLiked = post.likes.some(
      like => like.toString() === userId
    );

    if (alreadyLiked) {
      // Unlike - remove like
      post.likes = post.likes.filter(
        like => like.toString() !== userId
      );
    } else {
      // Like - add like
      post.likes.push(userId);
    }

    await post.save();

    res.json({
      message: alreadyLiked ? 'Post unliked successfully' : 'Post liked successfully',
      likes: post.likes.length,
      alreadyLiked
    });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/posts/:id/comments
// @desc    Add a comment to a post
// @access  Private
router.post('/:id/comments', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    const postId = req.params.id;
    const userId = req.user.userId;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Create comment
    post.comments.push({ user: userId, text: text.trim() });
    await post.save();

    // Populate user info
    await post.populate({
      path: 'comments',
      populate: {
        path: 'user',
        select: 'name username profilePicture'
      }
    });

    res.status(201).json({
      message: 'Comment added successfully',
      comments: post.comments
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/comments/:id
// @desc    Delete a comment
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const commentId = req.params.id;

    // Find the comment and the post it belongs to
    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const post = await Post.findById(comment.post);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check authorization - only comment owner can delete
    if (comment.user.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    // Remove comment from post
    post.comments = post.comments.filter(
      c => c._id.toString() !== commentId
    );

    await post.save();

    res.json({
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/posts/:id/bookmark
// @desc    Bookmark/unbookmark a post
// @access  Private
router.post('/:id/bookmark', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const userId = req.user.userId;

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if already bookmarked
    const alreadyBookmarked = post.bookmarkedBy.some(
      bookmark => bookmark.toString() === userId
    );

    if (alreadyBookmarked) {
      // Remove bookmark
      post.bookmarkedBy = post.bookmarkedBy.filter(
        bookmark => bookmark.toString() !== userId
      );
      await post.save();
      res.json({
        message: 'Post removed from bookmarks',
        bookmarked: false
      });
    } else {
      // Add bookmark
      post.bookmarkedBy.push(userId);
      await post.save();
      res.json({
        message: 'Post bookmarked successfully',
        bookmarked: true
      });
    }
  } catch (error) {
    console.error('Bookmark post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/explore
// @desc    Get explore posts (popular posts)
// @access  Private
router.get('/explore', authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ likes: -1 })
      .limit(10)
      .populate('user', 'name username profilePicture')
      .lean();

    res.json({
      message: 'Explore posts retrieved successfully',
      posts
    });
  } catch (error) {
    console.error('Explore posts error:', error);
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