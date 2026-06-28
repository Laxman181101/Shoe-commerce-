const prisma = require('../../config/db');

const createNotification = async (data) => {
  return await prisma.notification.create({ data });
};

const getNotificationsByUserId = async (userId) => {
  return await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
};

const markAsRead = async (id, userId) => {
  return await prisma.notification.update({
    where: { id, userId },
    data: { isRead: true }
  });
};

const markAllAsRead = async (userId) => {
  return await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true }
  });
};

const deleteNotification = async (id, userId) => {
  return await prisma.notification.delete({
    where: { id, userId }
  });
};

module.exports = {
  createNotification,
  getNotificationsByUserId,
  markAsRead,
  markAllAsRead,
  deleteNotification
};
