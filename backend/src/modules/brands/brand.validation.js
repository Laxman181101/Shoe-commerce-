const { z } = require('zod');

const createBrandSchema = z.object({
  name: z.string().min(1, { message: 'Brand name is required' }),
  logoUrl: z.string().url().optional(),
  description: z.string().optional(),
});

const updateBrandSchema = createBrandSchema.partial();

module.exports = {
  createBrandSchema,
  updateBrandSchema,
};
