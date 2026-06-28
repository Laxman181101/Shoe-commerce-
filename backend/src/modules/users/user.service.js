const prisma = require('../../config/db');
const bcrypt = require('bcrypt');

const getAllUsers = async () => {
  return prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
};

const getUserById = async (id) => {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
};

const createUser = async (userData) => {
  const { email, mobileNumber, password, name, role } = userData;

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { mobileNumber }
      ]
    }
  });
  if (existingUser) throw new Error('Email or Mobile Number already in use');

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { email, mobileNumber, password: hashedPassword, name, role, isVerified: true },
    select: { id: true, email: true, mobileNumber: true, name: true, role: true, isVerified: true, createdAt: true },
  });

  return user;
};

const updateUser = async (id, updateData) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new Error('User not found');

  if (user.role === 'SUPER_ADMIN' && updateData.role) {
    throw new Error('Action denied: Cannot change the role of the Super Admin.');
  }

  if (updateData.password) {
    updateData.password = await bcrypt.hash(updateData.password, 10);
  }

  return prisma.user.update({
    where: { id },
    data: updateData,
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
};

const deleteUser = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new Error('User not found');
  
  if (user.role === 'SUPER_ADMIN') {
    throw new Error('Action denied: You cannot delete the Super Admin owner account.');
  }

  return prisma.user.delete({
    where: { id },
    select: { id: true, email: true, name: true, role: true },
  });
};

const updateProfile = async (id, updateData) => {
  // We can reuse updateUser logic since the controller + validation 
  // schema restrict which fields can be updated.
  return updateUser(id, updateData);
};

const blockUser = async (id, isBlocked) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new Error('User not found');
  
  if (user.role === 'SUPER_ADMIN') {
    throw new Error('Action denied: You cannot block the Super Admin owner account.');
  }

  return prisma.user.update({
    where: { id },
    data: { isBlocked },
    select: { id: true, email: true, name: true, role: true, isBlocked: true },
  });
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateProfile,
  blockUser,
};
