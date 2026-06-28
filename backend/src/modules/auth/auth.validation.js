const { z } = require('zod');

// List of common email domain typos to block
const commonTypos = ['gmai.com', 'gmal.com', 'gmail.con', 'gamil.com', 'gmaill.com', 'yaho.com', 'yahoo.con', 'hotmal.com', 'hotmail.con'];

const strictEmailValidator = z.string()
  .email({ message: 'Invalid email address' })
  .refine((email) => {
    const domain = email.split('@')[1];
    return !commonTypos.includes(domain);
  }, { message: 'This email domain looks like a typo. Please provide a valid email.' });

const signupSchema = z.object({
  name: z.string().min(2, { message: 'Full name is required' }),
  mobileNumber: z.string().regex(/^\d{10}$/, { message: 'Mobile number must be exactly 10 digits' }),
  email: strictEmailValidator,
  password: z.string().min(6, { message: 'Password must be at least 6 characters long' }),
});

const loginSchema = z.object({
  emailOrMobile: z.string().min(1, { message: 'Email or Mobile Number is required' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

const verifyOtpSchema = z.object({
  emailOrMobile: z.string().min(1, { message: 'Email or Mobile Number is required' }),
  otp: z.string().length(6, { message: 'OTP must be 6 digits' }),
});

const forgotPasswordSchema = z.object({
  email: strictEmailValidator,
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, { message: 'Token is required' }),
  newPassword: z.string().min(6, { message: 'Password must be at least 6 characters long' }),
});

module.exports = {
  signupSchema,
  loginSchema,
  verifyOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
