const prisma = require('../../config/db');

const getAllProducts = async (filters = {}) => {
  const { search, brand, category, type, gender } = filters;
  
  const where = {};
  if (search) {
    where.name = { contains: search, mode: 'insensitive' };
  }
  if (brand) {
    where.brand = { 
      name: { equals: brand, mode: 'insensitive' } 
    };
  }
  if (category) {
    where.category = { equals: category, mode: 'insensitive' };
  }
  if (type) {
    where.type = {
      name: { equals: type, mode: 'insensitive' }
    };
  }
  if (gender) {
    where.gender = { equals: gender.toUpperCase() };
  }

  return prisma.product.findMany({
    where,
    include: { brand: true, type: true },
    orderBy: { createdAt: 'desc' },
  });
};

const getProductById = async (id) => {
  return prisma.product.findUnique({
    where: { id },
    include: { brand: true, type: true },
  });
};

const createProduct = async (productData) => {
  return prisma.product.create({
    data: productData,
  });
};

const updateProduct = async (id, updateData) => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new Error('Product not found');

  return prisma.product.update({
    where: { id },
    data: updateData,
  });
};

const deleteProduct = async (id) => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new Error('Product not found');

  return prisma.product.delete({
    where: { id },
  });
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
