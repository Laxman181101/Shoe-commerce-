const authService = require('./auth.service');
const { signupSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, verifyOtpSchema } = require('./auth.validation');

const signup = async (req, res) => {
  try {
    // Validate request body
    const validatedData = signupSchema.parse(req.body);
    
    // Call service layer
    const result = await authService.signup(validatedData);
    
    res.status(201).json({
      success: true,
      message: result.message,
      data: { otp: result.otp },
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { emailOrMobile, otp } = verifyOtpSchema.parse(req.body);
    
    const { user, token } = await authService.verifyOtp(emailOrMobile, otp);
    
    res.status(200).json({
      success: true,
      message: 'OTP verified successfully. You are now logged in.',
      data: { user, token },
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { emailOrMobile, password } = loginSchema.parse(req.body);
    
    const { user, token } = await authService.login(emailOrMobile, password);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user, token },
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(401).json({ success: false, message: error.message });
  }
};

const logout = async (req, res) => {
  // In a stateless JWT system, logout is handled client-side by deleting the token.
  // For completeness, we return a success response here.
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const resetToken = await authService.forgotPassword(email);
    
    // In production, send this via email. For now we respond with it.
    res.status(200).json({
      success: true,
      message: 'Password reset token generated. In a real app, this would be sent to your email.',
      data: { resetToken }
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);
    await authService.resetPassword(token, newPassword);
    
    res.status(200).json({
      success: true,
      message: 'Password reset successfully',
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  signup,
  verifyOtp,
  login,
  logout,
  forgotPassword,
  resetPassword,
};
