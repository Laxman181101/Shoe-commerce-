const { z } = require('zod');

const createProductSchema = z.object({
  name: z.string().min(1, { message: 'Product name is required' }),
  description: z.string().optional(),
  price: z.number().positive({ message: 'Price must be positive' }),
  stock: z.number().int().nonnegative().default(0),
  imageUrl: z.string().optional(),
  brandId: z.number().int().optional().nullable(),
  typeId: z.number().int().optional().nullable(),
  gender: z.enum(['MEN', 'WOMEN', 'KIDS', 'UNISEX']).optional(),
  category: z.string().optional(),
  sizes: z.array(z.number().int()).optional(),
});

const updateProductSchema = createProductSchema.partial();

module.exports = {
  createProductSchema,
  updateProductSchema,
};
