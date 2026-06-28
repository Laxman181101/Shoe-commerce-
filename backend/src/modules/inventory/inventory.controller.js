const inventoryService = require('./inventory.service');
const { updateStockSchema } = require('./inventory.validation');

const getLowStockAlerts = async (req, res) => {
  try {
    const threshold = req.query.threshold ? parseInt(req.query.threshold, 10) : 10;
    const alerts = await inventoryService.getLowStockAlerts(threshold);
    res.json({ success: true, data: alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateProductStock = async (req, res) => {
  try {
    const validatedData = updateStockSchema.parse(req.body);
    const updatedProduct = await inventoryService.updateProductStock(parseInt(req.params.productId, 10), validatedData.stock);
    res.json({ success: true, data: updatedProduct, message: 'Product stock updated successfully' });
  } catch (error) {
    if (error.errors) return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateVariantStock = async (req, res) => {
  try {
    const validatedData = updateStockSchema.parse(req.body);
    const updatedVariant = await inventoryService.updateVariantStock(parseInt(req.params.variantId, 10), validatedData.stock);
    res.json({ success: true, data: updatedVariant, message: 'Variant stock updated successfully' });
  } catch (error) {
    if (error.errors) return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getLowStockAlerts,
  updateProductStock,
  updateVariantStock,
};
