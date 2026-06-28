const prisma = require('../../config/db');

const getAllBrands = async () => {
  return prisma.brand.findMany({
    orderBy: { name: 'asc' },
  });
};

const getBrandById = async (id) => {
  return prisma.brand.findUnique({
    where: { id },
  });
};

const createBrand = async (brandData) => {
  const existingBrand = await prisma.brand.findUnique({
    where: { name: brandData.name }
  });
  
  if (existingBrand) {
    throw new Error('Brand with this name already exists');
  }

  return prisma.brand.create({
    data: brandData,
  });
};

const updateBrand = async (id, updateData) => {
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) throw new Error('Brand not found');

  if (updateData.name && updateData.name !== brand.name) {
    const existingBrand = await prisma.brand.findUnique({
      where: { name: updateData.name }
    });
    if (existingBrand) throw new Error('Brand with this name already exists');
  }

  return prisma.brand.update({
    where: { id },
    data: updateData,
  });
};

const deleteBrand = async (id) => {
  const brand = await prisma.brand.findUnique({ 
    where: { id },
    include: { products: true }
  });
  
  if (!brand) throw new Error('Brand not found');
  
  if (brand.products.length > 0) {
    throw new Error(`Cannot delete brand. ${brand.products.length} products are linked to it.`);
  }

  return prisma.brand.delete({
    where: { id },
  });
};

module.exports = {
  getAllBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};
