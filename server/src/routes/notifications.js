import { Router } from 'express';
import { Notification } from '../models.js';
import { protect, asyncRoute } from '../middleware.js';

const r = Router();

r.use(protect);

// Get notifications and unread count
r.get('/', asyncRoute(async (req, res) => {
  const notifications = await Notification.find({
    user: req.user._id
  }).sort({ createdAt: -1 }).limit(50);

  const unreadCount = await Notification.countDocuments({
    user: req.user._id,
    read: false
  });

  res.json({ notifications, unreadCount });
}));

// Mark one notification as read
r.patch('/:id/read', asyncRoute(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { new: true }
  );

  if (!notification) {
    return res.status(404).json({ message: 'Notification not found' });
  }

  res.json({ notification });
}));

// Mark all notifications as read
r.patch('/read-all', asyncRoute(async (req, res) => {
  await Notification.updateMany(
    { user: req.user._id, read: false },
    { read: true }
  );

  res.json({ message: 'All notifications marked as read' });
}));

export default r;