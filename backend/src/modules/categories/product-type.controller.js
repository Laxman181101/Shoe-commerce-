const productTypeService = require('./product-type.service');
const { productTypeSchema, updateProductTypeSchema } = require('./product-type.validation');

const getAllProductTypes = async (req, res) => {
  try {
    const types = await productTypeService.getAllProductTypes();
    res.json({ success: true, data: types });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProductTypeById = async (req, res) => {
  try {
    const type = await productTypeService.getProductTypeById(parseInt(req.params.id, 10));
    if (!type) return res.status(404).json({ success: false, message: 'Product Type not found' });
    res.json({ success: true, data: type });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createProductType = async (req, res) => {
  try {
    const validatedData = productTypeSchema.parse(req.body);
    const type = await productTypeService.createProductType(validatedData);
    res.status(201).json({ success: true, data: type, message: 'Product Type created successfully' });
  } catch (error) {
    if (error.errors) return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateProductType = async (req, res) => {
  try {
    const validatedData = updateProductTypeSchema.parse(req.body);
    const type = await productTypeService.updateProductType(parseInt(req.params.id, 10), validatedData);
    res.json({ success: true, data: type, message: 'Product Type updated successfully' });
  } catch (error) {
    if (error.errors) return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteProductType = async (req, res) => {
  try {
    await productTypeService.deleteProductType(parseInt(req.params.id, 10));
    res.json({ success: true, message: 'Product Type deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllProductTypes,
  getProductTypeById,
  createProductType,
  updateProductType,
  deleteProductType,
};
