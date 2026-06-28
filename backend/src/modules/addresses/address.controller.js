const addressService = require('./address.service');
const { createAddressSchema, updateAddressSchema } = require('./address.validation');

const createAddress = async (req, res) => {
  try {
    const validatedData = createAddressSchema.parse(req.body);
    const userId = req.user.id;
    const address = await addressService.createAddress(userId, validatedData);
    res.status(201).json({ success: true, message: 'Address added', data: address });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const getAddresses = async (req, res) => {
  try {
    const userId = req.user.id;
    const addresses = await addressService.getAddresses(userId);
    res.status(200).json({ success: true, data: addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateAddress = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const validatedData = updateAddressSchema.parse(req.body);
    const address = await addressService.updateAddress(id, userId, validatedData);
    res.status(200).json({ success: true, message: 'Address updated', data: address });
  } catch (error) {
    if (error.name === 'ZodError') return res.status(400).json({ success: false, errors: error.errors });
    res.status(400).json({ success: false, message: error.message });
  }
};

const setDefaultAddress = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const address = await addressService.setDefaultAddress(id, userId);
    res.status(200).json({ success: true, message: 'Default address set', data: address });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    await addressService.deleteAddress(id, userId);
    res.status(200).json({ success: true, message: 'Address deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createAddress,
  getAddresses,
  updateAddress,
  setDefaultAddress,
  deleteAddress
};
