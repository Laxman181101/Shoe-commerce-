const notificationRepository = require('./notification.repository');

const createNotification = async (data) => {
  return await notificationRepository.createNotification(data);
};

const getMyNotifications = async (userId) => {
  return await notificationRepository.getNotificationsByUserId(userId);
};

const markAsRead = async (id, userId) => {
  return await notificationRepository.markAsRead(id, userId);
};

const markAllAsRead = async (userId) => {
  return await notificationRepository.markAllAsRead(userId);
};

const deleteNotification = async (id, userId) => {
  return await notificationRepository.deleteNotification(id, userId);
};

module.exports = {
  createNotification,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
};
