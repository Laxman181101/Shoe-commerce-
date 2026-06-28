require('dotenv').config();
const prisma = require('../config/db');

const seedProductTypes = async () => {
  const types = [
    { name: 'Sneakers', description: 'Sports and casual athletic shoes' },
    { name: 'Formal', description: 'Office and formal wear shoes' },
    { name: 'Casual', description: 'Everyday casual shoes' },
    { name: 'Slippers', description: 'Comfortable indoor and outdoor slippers' },
    { name: 'Sandals', description: 'Open-toe summer wear sandals' },
    { name: 'Boots', description: 'Winter and tough terrain boots' },
    { name: 'Loafers', description: 'Slip-on leather casual/formal shoes' },
    { name: 'Heels', description: 'High heel shoes for women' },
    { name: 'Flats', description: 'Flat sole comfortable footwear' },
    { name: 'Wedges', description: 'Wedge-heeled shoes or sandals' },
    { name: 'Flip-Flops', description: 'Lightweight summer casual flip-flops' },
    { name: 'Running Shoes', description: 'Performance shoes for running and jogging' },
    { name: 'Walking Shoes', description: 'Comfortable shoes for long walks' },
    { name: 'Training Shoes', description: 'Gym and cross-training shoes' },
    { name: 'Clogs', description: 'Crocs style foam clog shoes' },
    { name: 'Mules', description: 'Backless slip-on shoes' },
    { name: 'Safety Shoes', description: 'Industrial and work safety footwear' },
    { name: 'Trekking Shoes', description: 'Outdoor hiking and trekking shoes' },
    { name: 'Slip-ons', description: 'Easy to wear slip-on casual shoes' }
  ];

  console.log('Seeding Product Types (Categories)...');
  
  for (const type of types) {
    const exists = await prisma.productType.findUnique({ where: { name: type.name } });
    if (!exists) {
      await prisma.productType.create({ data: type });
      console.log(`Created product type: ${type.name}`);
    } else {
      console.log(`Product type ${type.name} already exists.`);
    }
  }
  
  console.log('Product Types seeding complete!');
};

seedProductTypes()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    console.log('Done');
  });
