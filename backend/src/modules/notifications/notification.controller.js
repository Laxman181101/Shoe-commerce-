const notificationService = require('./notification.service');
const { createNotificationSchema } = require('./notification.validation');

const createNotification = async (req, res) => {
  try {
    const validatedData = createNotificationSchema.parse(req.body);
    const notification = await notificationService.createNotification(validatedData);
    res.status(201).json({ success: true, message: 'Notification created', data: notification });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const notifications = await notificationService.getMyNotifications(userId);
    res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const notification = await notificationService.markAsRead(id, userId);
    res.status(200).json({ success: true, message: 'Notification marked as read', data: notification });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    await notificationService.markAllAsRead(userId);
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    await notificationService.deleteNotification(id, userId);
    res.status(200).json({ success: true, message: 'Notification deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createNotification,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
};
