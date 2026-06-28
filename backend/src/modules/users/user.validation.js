const { z } = require('zod');

// List of common email domain typos to block
const commonTypos = ['gmai.com', 'gmal.com', 'gmail.con', 'gamil.com', 'gmaill.com', 'yaho.com', 'yahoo.con', 'hotmal.com', 'hotmail.con'];

const strictEmailValidator = z.string()
  .email({ message: 'Invalid email address' })
  .refine((email) => {
    const domain = email.split('@')[1];
    return !commonTypos.includes(domain);
  }, { message: 'This email domain looks like a typo. Please provide a valid email.' });

const createUserSchema = z.object({
  email: strictEmailValidator,
  mobileNumber: z.string().regex(/^\d{10}$/, { message: 'Mobile number must be exactly 10 digits' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters long' }),
  name: z.string().optional(),
  role: z.enum(['DELIVERY_AGENT', 'USER']), // SUPER_ADMIN removed to enforce single owner rule
});

const updateUserSchema = z.object({
  email: strictEmailValidator.optional(),
  name: z.string().optional(),
  role: z.enum(['DELIVERY_AGENT', 'USER']).optional(), // SUPER_ADMIN removed
  password: z.string().min(6).optional(),
});

const updateProfileSchema = z.object({
  email: strictEmailValidator.optional(),
  name: z.string().optional(),
  password: z.string().min(6).optional(),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updateProfileSchema,
};
