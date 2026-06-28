const { z } = require('zod');

const updateStockSchema = z.object({
  stock: z.number().int().nonnegative('Stock cannot be negative'),
});

module.exports = {
  updateStockSchema,
};
