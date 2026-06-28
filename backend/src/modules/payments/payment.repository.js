const prisma = require('../../config/db');

const getOrderById = async (orderId) => {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true, user: true }
  });
};

const createPaymentRecord = async (data) => {
  return prisma.payment.create({
    data
  });
};

const updatePaymentRecord = async (id, data) => {
  return prisma.payment.update({
    where: { id },
    data
  });
};

const getPaymentByOrderId = async (orderId) => {
  return prisma.payment.findUnique({
    where: { orderId }
  });
};

module.exports = {
  getOrderById,
  createPaymentRecord,
  updatePaymentRecord,
  getPaymentByOrderId
};
