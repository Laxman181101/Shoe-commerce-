const addressRepository = require('./address.repository');

const createAddress = async (userId, data) => {
  // Check if it is the first address, if so, make it default
  const existingAddresses = await addressRepository.getAddressesByUserId(userId);
  if (existingAddresses.length === 0) {
    data.isDefault = true;
  }
  
  if (data.isDefault) {
    // If explicitly set to default, we need to unset others first
    // but Prisma create doesn't support running unsets before, so we create then setDefault
    const createdAddress = await addressRepository.createAddress({ ...data, userId });
    return await addressRepository.setDefaultAddress(createdAddress.id, userId);
  }

  return await addressRepository.createAddress({ ...data, userId });
};

const getAddresses = async (userId) => {
  return await addressRepository.getAddressesByUserId(userId);
};

const updateAddress = async (id, userId, data) => {
  const address = await addressRepository.getAddressById(id, userId);
  if (!address) throw new Error('Address not found');

  if (data.isDefault) {
    await addressRepository.setDefaultAddress(id, userId);
  }

  return await addressRepository.updateAddress(id, userId, data);
};

const setDefaultAddress = async (id, userId) => {
  const address = await addressRepository.getAddressById(id, userId);
  if (!address) throw new Error('Address not found');

  return await addressRepository.setDefaultAddress(id, userId);
};

const deleteAddress = async (id, userId) => {
  const address = await addressRepository.getAddressById(id, userId);
  if (!address) throw new Error('Address not found');

  return await addressRepository.deleteAddress(id, userId);
};

module.exports = {
  createAddress,
  getAddresses,
  updateAddress,
  setDefaultAddress,
  deleteAddress
};
