const { z } = require('zod');

const createOrderSchema = z.object({
  address: z.string().min(5, { message: 'Delivery address is required' }),
  items: z.array(
    z.object({
      productId: z.number().int().positive(),
      quantity: z.number().int().positive(),
    })
  ).min(1, { message: 'Order must contain at least one item' }),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
};
