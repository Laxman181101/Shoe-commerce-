const { z } = require('zod');

const variantSchema = z.object({
  productId: z.number().int().positive(),
  color: z.string().optional(),
  size: z.number().int().optional(),
  stock: z.number().int().nonnegative().default(0),
  sku: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
});

const updateVariantSchema = variantSchema.partial();

module.exports = {
  variantSchema,
  updateVariantSchema,
};
