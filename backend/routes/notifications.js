const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const authMiddleware = require('../middleware/auth');

// @route   GET /api/notifications
// @desc    Get all notifications
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const recipientId = req.user.userId;

    const notifications = await Notification.find({ recipient: recipientId })
      .sort({ createdAt: -1 })
      .populate('sender', 'name username profilePicture')
      .populate('post')
      .lean();

    // Mark all as read
    if (notifications.length > 0) {
      await Notification.updateMany(
        { recipient: recipientId, isRead: false },
        { isRead: true }
      );
    }

    res.json({
      message: 'Notifications retrieved successfully',
      notifications
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', authMiddleware, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({
      message: 'Notification marked as read',
      notification
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to create notification
async function createNotification(recipientId, senderId, type, postId, message) {
  const notification = new Notification({
    recipient: recipientId,
    sender: senderId,
    type,
    post: postId,
    message
  });

  await notification.save();
  return notification;
}

module.exports = router;