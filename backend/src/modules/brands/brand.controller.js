const brandService = require('./brand.service');
const { createBrandSchema, updateBrandSchema } = require('./brand.validation');

const getAllBrands = async (req, res) => {
  try {
    const brands = await brandService.getAllBrands();
    res.json({ success: true, data: brands });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getBrandById = async (req, res) => {
  try {
    const brand = await brandService.getBrandById(parseInt(req.params.id, 10));
    if (!brand) return res.status(404).json({ success: false, message: 'Brand not found' });
    res.json({ success: true, data: brand });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createBrand = async (req, res) => {
  try {
    const validatedData = createBrandSchema.parse(req.body);
    const newBrand = await brandService.createBrand(validatedData);
    res.status(201).json({ success: true, data: newBrand });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateBrand = async (req, res) => {
  try {
    const validatedData = updateBrandSchema.parse(req.body);
    const updatedBrand = await brandService.updateBrand(parseInt(req.params.id, 10), validatedData);
    res.json({ success: true, data: updatedBrand });
  } catch (error) {
    if (error.errors) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteBrand = async (req, res) => {
  try {
    await brandService.deleteBrand(parseInt(req.params.id, 10));
    res.json({ success: true, message: 'Brand deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};
