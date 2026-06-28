const prisma = require('../../config/db');

const getVariantById = async (id) => {
  return prisma.productVariant.findUnique({ where: { id } });
};

const getVariantsByProductId = async (productId) => {
  return prisma.productVariant.findMany({ where: { productId } });
};

const getVariantBySku = async (sku) => {
  return prisma.productVariant.findUnique({ where: { sku } });
};

const createVariant = async (data) => {
  return prisma.productVariant.create({ data });
};

const updateVariant = async (id, data) => {
  return prisma.productVariant.update({
    where: { id },
    data
  });
};

const deleteVariant = async (id) => {
  return prisma.productVariant.delete({ where: { id } });
};

module.exports = {
  getVariantById,
  getVariantsByProductId,
  getVariantBySku,
  createVariant,
  updateVariant,
  deleteVariant,
};
