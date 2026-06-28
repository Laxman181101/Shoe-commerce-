const prisma = require('../config/db');
const bcrypt = require('bcrypt');

const seedAdmin = async () => {
  try {
    const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'admin@shoecommerce.com';
    const adminPassword = process.env.SUPER_ADMIN_PASSWORD || 'Admin@123';
    const adminName = process.env.SUPER_ADMIN_NAME || 'Super Admin';
    const adminMobile = process.env.SUPER_ADMIN_MOBILE || '0000000000';

    // Check if a SUPER_ADMIN already exists (to prevent multiple admins if email is changed in env)
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'SUPER_ADMIN' }
    });

    if (existingAdmin) {
      console.log('✅ Super Admin already exists in the database.');
      // Optional: You could update the existing admin's credentials here if they mismatch env
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await prisma.user.create({
      data: {
        name: adminName,
        email: adminEmail,
        mobileNumber: adminMobile,
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        isVerified: true, // Admin is auto-verified
      }
    });

    console.log('✅ Super Admin created successfully from .env configurations.');
  } catch (error) {
    console.error('❌ Error seeding Super Admin:', error);
  }
};

module.exports = seedAdmin;
