const productTypeRepository = require('./productType.repository');
const { PREDEFINED_TYPES, ERROR_MESSAGES } = require('./constants/productType.constants');
const CreateProductTypeDto = require('./dto/createProductType.dto');
const UpdateProductTypeDto = require('./dto/updateProductType.dto');
const { createProductTypeSchema, updateProductTypeSchema } = require('./productType.validation');

class ProductTypeService {
  
  // Advanced caching mechanism simulation
  constructor() {
    this.cache = new Map();
    this.CACHE_KEY = 'ALL_PRODUCT_TYPES';
  }

  async clearCache() {
    this.cache.clear();
  }

  async getAllTypes(query) {
    // If no query parameters, use cache
    if (!query.search && !query.page && this.cache.has(this.CACHE_KEY)) {
      return this.cache.get(this.CACHE_KEY);
    }

    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 50;
    const skip = (page - 1) * limit;

    const result = await productTypeRepository.findAll({ skip, take: limit, search: query.search });
    
    // Cache the default result
    if (!query.search && !query.page) {
      this.cache.set(this.CACHE_KEY, result);
    }
    
    return result;
  }

  async getTypeById(id) {
    if (isNaN(id)) throw new Error(ERROR_MESSAGES.INVALID_ID);
    const type = await productTypeRepository.findById(id);
    if (!type) throw new Error(ERROR_MESSAGES.NOT_FOUND);
    return type;
  }

  async createType(data) {
    // Validate
    const validData = createProductTypeSchema.parse(data);
    const dto = new CreateProductTypeDto(validData);
    
    // Check duplication
    const existing = await productTypeRepository.findByName(dto.name);
    if (existing) throw new Error(ERROR_MESSAGES.ALREADY_EXISTS);
    
    const created = await productTypeRepository.create(dto.toDbPayload());
    await this.clearCache();
    return created;
  }

  async updateType(id, data) {
    if (isNaN(id)) throw new Error(ERROR_MESSAGES.INVALID_ID);
    
    await this.getTypeById(id); // Check existence
    
    const validData = updateProductTypeSchema.parse(data);
    const dto = new UpdateProductTypeDto(validData);
    
    // Prevent name collision
    if (dto.name) {
      const existing = await productTypeRepository.findByName(dto.name);
      if (existing && existing.id !== parseInt(id)) {
        throw new Error(ERROR_MESSAGES.ALREADY_EXISTS);
      }
    }

    const updated = await productTypeRepository.update(id, dto.toDbPayload());
    await this.clearCache();
    return updated;
  }

  async deleteType(id) {
    if (isNaN(id)) throw new Error(ERROR_MESSAGES.INVALID_ID);
    await this.getTypeById(id); // Check existence
    
    // In a real app we might check if products are attached before deletion
    // Prisma handles relation errors if not cascading
    const deleted = await productTypeRepository.delete(id);
    await this.clearCache();
    return deleted;
  }

  // Advanced feature: Initialize Predefined Constant Types
  async seedPredefinedTypes() {
    const payloads = Object.values(PREDEFINED_TYPES).map(name => ({ name, description: 'Auto-generated ' + name }));
    const result = await productTypeRepository.createMany(payloads);
    await this.clearCache();
    return result;
  }
}

module.exports = new ProductTypeService();
