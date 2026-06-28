const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const prisma = require('../../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

const signup = async (userData) => {
  const { name, mobileNumber, email, password } = userData;

  // Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { mobileNumber }
      ]
    },
  });

  if (existingUser) {
    if (existingUser.isVerified) {
      throw new Error('User with this email or mobile number already exists');
    }
    // If not verified, we can allow re-sending OTP by updating the existing unverified record
    // Alternatively, just delete the old one. We'll update it here.
    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const otpExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
    
    await prisma.user.update({
      where: { id: existingUser.id },
      data: { name, mobileNumber, email, password: hashedPassword, signupOtp: otp, signupOtpExpire: otpExpire }
    });
    
    return { otp, message: 'OTP sent successfully (Dev only: view otp in response)' };
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  const otp = generateOtp();
  const otpExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

  // Create user
  await prisma.user.create({
    data: {
      email,
      mobileNumber,
      name,
      password: hashedPassword,
      signupOtp: otp,
      signupOtpExpire: otpExpire,
    },
  });

  return { otp, message: 'OTP sent successfully (Dev only: view otp in response)' };
};

const verifyOtp = async (emailOrMobile, otp) => {
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: emailOrMobile }, { mobileNumber: emailOrMobile }],
      signupOtp: otp,
      signupOtpExpire: { gt: new Date() }
    }
  });

  if (!user) {
    throw new Error('Invalid or expired OTP');
  }

  if (user.isBlocked) {
    throw new Error('Your account has been blocked by the administrator.');
  }

  // Update user as verified
  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      isVerified: true,
      signupOtp: null,
      signupOtpExpire: null,
    }
  });

  // Generate JWT token
  const token = jwt.sign({ userId: updatedUser.id, email: updatedUser.email }, JWT_SECRET, {
    expiresIn: '7d',
  });

  const { password: _, ...userWithoutPassword } = updatedUser;
  return { user: userWithoutPassword, token };
};

const login = async (emailOrMobile, password) => {
  // Find user
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: emailOrMobile },
        { mobileNumber: emailOrMobile }
      ]
    },
  });

  if (!user) {
    throw new Error('Invalid credentials');
  }

  if (user.isBlocked) {
    throw new Error('Your account has been blocked by the administrator.');
  }

  if (!user.isVerified) {
    throw new Error('Please verify your account using OTP before logging in');
  }

  // Compare password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Invalid credentials');
  }

  // Generate JWT token
  const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });

  const { password: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};

const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error('User not found with this email');
  }

  // Generate token
  const resetToken = crypto.randomBytes(20).toString('hex');
  // Hash token to save in DB
  const resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  const resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  await prisma.user.update({
    where: { email },
    data: {
      resetPasswordToken,
      resetPasswordExpire,
    },
  });

  // Normally you would send this via email.
  // For now, we return it so the controller can send it in response for dev purposes.
  return resetToken;
};

const resetPassword = async (token, newPassword) => {
  // Hash token to match DB
  const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await prisma.user.findFirst({
    where: {
      resetPasswordToken,
      resetPasswordExpire: { gt: new Date() },
    },
  });

  if (!user) {
    throw new Error('Invalid or expired password reset token');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpire: null,
    },
  });

  return true;
};

module.exports = {
  signup,
  verifyOtp,
  login,
  forgotPassword,
  resetPassword,
};
