const productTypeService = require('./productType.service');

class ProductTypeController {
  async getAllTypes(req, res, next) {
    try {
      const result = await productTypeService.getAllTypes(req.query);
      res.status(200).json({ success: true, data: result.data, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getTypeById(req, res, next) {
    try {
      const result = await productTypeService.getTypeById(req.params.id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createType(req, res, next) {
    try {
      const result = await productTypeService.createType(req.body);
      res.status(201).json({ success: true, data: result, message: 'Product Type created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async updateType(req, res, next) {
    try {
      const result = await productTypeService.updateType(req.params.id, req.body);
      res.status(200).json({ success: true, data: result, message: 'Product Type updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async deleteType(req, res, next) {
    try {
      await productTypeService.deleteType(req.params.id);
      res.status(200).json({ success: true, message: 'Product Type deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async seedTypes(req, res, next) {
    try {
      const result = await productTypeService.seedPredefinedTypes();
      res.status(201).json({ success: true, data: result, message: 'Predefined Types seeded successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProductTypeController();
