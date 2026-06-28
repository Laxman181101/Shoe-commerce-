const prisma = require('../../config/db');

class ProductTypeRepository {
  async findAll({ skip = 0, take = 50, search = '' }) {
    const where = search ? {
      name: { contains: search, mode: 'insensitive' }
    } : {};
    
    const [data, total] = await Promise.all([
      prisma.productType.findMany({
        where,
        skip,
        take,
        orderBy: { name: 'asc' }
      }),
      prisma.productType.count({ where })
    ]);
    
    return { data, total };
  }

  async findById(id) {
    return prisma.productType.findUnique({
      where: { id: parseInt(id) }
    });
  }

  async findByName(name) {
    return prisma.productType.findUnique({
      where: { name }
    });
  }

  async create(payload) {
    return prisma.productType.create({
      data: payload
    });
  }

  async update(id, payload) {
    return prisma.productType.update({
      where: { id: parseInt(id) },
      data: payload
    });
  }

  async delete(id) {
    return prisma.productType.delete({
      where: { id: parseInt(id) }
    });
  }
  
  // Advanced feature: create multiple at once (Bulk Insert)
  async createMany(payloadArray) {
    return prisma.productType.createMany({
      data: payloadArray,
      skipDuplicates: true
    });
  }
}

module.exports = new ProductTypeRepository();
