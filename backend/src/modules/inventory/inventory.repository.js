const prisma = require('../../config/db');

const getLowStockProducts = async (threshold) => {
  return prisma.product.findMany({
    where: { stock: { lt: threshold } },
    select: { id: true, name: true, stock: true, brand: { select: { name: true } } }
  });
};

const getLowStockVariants = async (threshold) => {
  return prisma.productVariant.findMany({
    where: { stock: { lt: threshold } },
    include: { product: { select: { name: true } } }
  });
};

const updateProductStock = async (productId, newStock) => {
  return prisma.product.update({
    where: { id: productId },
    data: { stock: newStock }
  });
};

const updateVariantStock = async (variantId, newStock) => {
  return prisma.productVariant.update({
    where: { id: variantId },
    data: { stock: newStock }
  });
};

module.exports = {
  getLowStockProducts,
  getLowStockVariants,
  updateProductStock,
  updateVariantStock,
};
