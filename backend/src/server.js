const app = require('./app');
const prisma = require('./config/db'); // trigger restart inventory
const seedAdmin = require('./utils/seedAdmin');
const seedProducts = require('./utils/seedProducts');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Try connecting to DB to ensure it's up before starting server
    await prisma.$connect();
    console.log('✅ Database connected successfully!');

    // Seed Super Admin from .env
    await seedAdmin();
    
    // Seed Premium Products
    await seedProducts();

    const http = require('http');
    const server = http.createServer(app);
    server.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('Database disconnected.');
  process.exit(0);
});

startServer();