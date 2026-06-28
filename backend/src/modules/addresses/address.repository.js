const prisma = require('../../config/db');

const createAddress = async (data) => {
  return await prisma.address.create({ data });
};

const getAddressesByUserId = async (userId) => {
  return await prisma.address.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
};

const getAddressById = async (id, userId) => {
  return await prisma.address.findUnique({
    where: { id, userId }
  });
};

const updateAddress = async (id, userId, data) => {
  return await prisma.address.update({
    where: { id, userId },
    data
  });
};

const setDefaultAddress = async (id, userId) => {
  // Unset previous default
  await prisma.address.updateMany({
    where: { userId, isDefault: true },
    data: { isDefault: false }
  });

  // Set new default
  return await prisma.address.update({
    where: { id, userId },
    data: { isDefault: true }
  });
};

const deleteAddress = async (id, userId) => {
  return await prisma.address.delete({
    where: { id, userId }
  });
};

module.exports = {
  createAddress,
  getAddressesByUserId,
  getAddressById,
  updateAddress,
  setDefaultAddress,
  deleteAddress
};
