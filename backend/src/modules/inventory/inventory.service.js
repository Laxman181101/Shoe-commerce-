const inventoryRepo = require('./inventory.repository');
const prisma = require('../../config/db');

const getLowStockAlerts = async (threshold = 10) => {
  const lowStockProducts = await inventoryRepo.getLowStockProducts(threshold);
  const lowStockVariants = await inventoryRepo.getLowStockVariants(threshold);

  return {
    threshold,
    products: lowStockProducts,
    variants: lowStockVariants
  };
};

const updateProductStock = async (productId, stock) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error('Product not found');
  
  return inventoryRepo.updateProductStock(productId, stock);
};

const updateVariantStock = async (variantId, stock) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) throw new Error('Variant not found');

  return inventoryRepo.updateVariantStock(variantId, stock);
};

module.exports = {
  getLowStockAlerts,
  updateProductStock,
  updateVariantStock,
};
