const variantService = require('./variant.service');
const { variantSchema, updateVariantSchema } = require('./variant.validation');

const getVariantsByProductId = async (req, res) => {
  try {
    const variants = await variantService.getVariantsByProductId(parseInt(req.params.productId, 10));
    res.json({ success: true, data: variants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getVariantById = async (req, res) => {
  try {
    const variant = await variantService.getVariantById(parseInt(req.params.id, 10));
    if (!variant) return res.status(404).json({ success: false, message: 'Variant not found' });
    res.json({ success: true, data: variant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createVariant = async (req, res) => {
  try {
    const validatedData = variantSchema.parse(req.body);
    const variant = await variantService.createVariant(validatedData);
    res.status(201).json({ success: true, data: variant, message: 'Variant created successfully' });
  } catch (error) {
    if (error.errors) return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateVariant = async (req, res) => {
  try {
    const validatedData = updateVariantSchema.parse(req.body);
    const variant = await variantService.updateVariant(parseInt(req.params.id, 10), validatedData);
    res.json({ success: true, data: variant, message: 'Variant updated successfully' });
  } catch (error) {
    if (error.errors) return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteVariant = async (req, res) => {
  try {
    await variantService.deleteVariant(parseInt(req.params.id, 10));
    res.json({ success: true, message: 'Variant deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getVariantsByProductId,
  getVariantById,
  createVariant,
  updateVariant,
  deleteVariant,
};
