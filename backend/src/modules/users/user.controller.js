const userService = require('./user.service');
const { createUserSchema, updateUserSchema, updateProfileSchema } = require('./user.validation');
const CreateUserDto = require('./dto/createUser.dto');
const UpdateUserDto = require('./dto/updateUser.dto');
const { USER_STATUS } = require('./constants/user.constants');

const getProfile = async (req, res) => {
  try {
    const user = await userService.getUserById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const validatedData = updateProfileSchema.parse(req.body);
    const user = await userService.updateProfile(req.user.id, validatedData);
    res.status(200).json({ success: true, message: 'Profile updated successfully', data: user });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await userService.getUserById(parseInt(req.params.id));
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createUser = async (req, res) => {
  try {
    const validatedData = createUserSchema.parse(req.body);
    const userDto = new CreateUserDto(validatedData);
    const user = await userService.createUser(userDto);
    res.status(201).json({ success: true, message: 'User created successfully', data: user });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const validatedData = updateUserSchema.parse(req.body);
    const userDto = new UpdateUserDto(validatedData);
    const user = await userService.updateUser(parseInt(req.params.id), userDto);
    res.status(200).json({ success: true, message: 'User updated successfully', data: user });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await userService.deleteUser(parseInt(req.params.id));
    res.status(200).json({ success: true, message: 'User deleted successfully', data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const changeUserStatus = async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    const { status } = req.body;
    
    if (!status || !Object.values(USER_STATUS).includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${Object.values(USER_STATUS).join(', ')}` });
    }

    const isBlocked = status === USER_STATUS.BLOCKED;
    const user = await userService.blockUser(userId, isBlocked);
    res.status(200).json({ 
      success: true, 
      data: user, 
      message: `User status changed to ${status}` 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  changeUserStatus,
};
