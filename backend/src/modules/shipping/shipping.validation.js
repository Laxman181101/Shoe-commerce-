const { z } = require('zod');

const calculateRateSchema = z.object({
  pincode: z.string().min(6).max(6),
  cartTotal: z.number().min(0),
  totalItems: z.number().min(1)
});

module.exports = {
  calculateRateSchema
};
