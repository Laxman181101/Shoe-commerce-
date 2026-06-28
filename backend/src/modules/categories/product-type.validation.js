const { z } = require('zod');

const productTypeSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters long' }),
  description: z.string().optional(),
  imageUrl: z.string().url({ message: 'Invalid URL format' }).optional().or(z.literal('')),
});

const updateProductTypeSchema = productTypeSchema.partial();

module.exports = {
  productTypeSchema,
  updateProductTypeSchema,
};
