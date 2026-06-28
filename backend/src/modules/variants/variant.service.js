const variantRepo = require('./variant.repository');
const prisma = require('../../config/db');

const getVariantsByProductId = async (productId) => {
  return variantRepo.getVariantsByProductId(productId);
};

const getVariantById = async (id) => {
  return variantRepo.getVariantById(id);
};

const createVariant = async (data) => {
  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product) throw new Error('Product not found');

  if (data.sku) {
    const existingSku = await variantRepo.getVariantBySku(data.sku);
    if (existingSku) throw new Error('SKU already exists');
  }

  return variantRepo.createVariant(data);
};

const updateVariant = async (id, data) => {
  const existingVariant = await variantRepo.getVariantById(id);
  if (!existingVariant) throw new Error('Variant not found');

  if (data.sku && data.sku !== existingVariant.sku) {
    const existingSku = await variantRepo.getVariantBySku(data.sku);
    if (existingSku) throw new Error('SKU already exists');
  }

  return variantRepo.updateVariant(id, data);
};

const deleteVariant = async (id) => {
  const existingVariant = await variantRepo.getVariantById(id);
  if (!existingVariant) throw new Error('Variant not found');

  return variantRepo.deleteVariant(id);
};

module.exports = {
  getVariantsByProductId,
  getVariantById,
  createVariant,
  updateVariant,
  deleteVariant,
};
