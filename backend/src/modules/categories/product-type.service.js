const prisma = require('../../config/db');

const getAllProductTypes = async () => {
  return prisma.productType.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { products: true }
      }
    }
  });
};

const getProductTypeById = async (id) => {
  return prisma.productType.findUnique({
    where: { id },
    include: {
      products: true
    }
  });
};

const createProductType = async (data) => {
  const existingType = await prisma.productType.findUnique({
    where: { name: data.name }
  });
  if (existingType) throw new Error('Product Type with this name already exists');

  return prisma.productType.create({ data });
};

const updateProductType = async (id, data) => {
  const existingType = await prisma.productType.findUnique({ where: { id } });
  if (!existingType) throw new Error('Product Type not found');

  if (data.name && data.name !== existingType.name) {
    const nameCheck = await prisma.productType.findUnique({
      where: { name: data.name }
    });
    if (nameCheck) throw new Error('Product Type with this name already exists');
  }

  return prisma.productType.update({
    where: { id },
    data
  });
};

const deleteProductType = async (id) => {
  const existingType = await prisma.productType.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } }
  });
  
  if (!existingType) throw new Error('Product Type not found');

  if (existingType._count.products > 0) {
    throw new Error('Cannot delete this Product Type because it has associated products.');
  }

  return prisma.productType.delete({
    where: { id }
  });
};

module.exports = {
  getAllProductTypes,
  getProductTypeById,
  createProductType,
  updateProductType,
  deleteProductType,
};
