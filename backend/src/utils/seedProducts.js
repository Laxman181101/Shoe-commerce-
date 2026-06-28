const prisma = require('../config/db');

const seedProducts = async () => {
  try {
    const count = await prisma.product.count();
    if (count > 0) {
      return; // Products already seeded
    }

    // Seed Brands
    const nike = await prisma.brand.upsert({
      where: { name: 'Nike' },
      update: {},
      create: { name: 'Nike', description: 'Just Do It' }
    });
    const adidas = await prisma.brand.upsert({
      where: { name: 'Adidas' },
      update: {},
      create: { name: 'Adidas', description: 'Impossible is Nothing' }
    });
    const puma = await prisma.brand.upsert({
      where: { name: 'Puma' },
      update: {},
      create: { name: 'Puma', description: 'Forever Faster' }
    });

    const products = [
      {
        name: "Nike Air Max Pro",
        description: "Premium red and black design. High-performance cushioning for urban streets.",
        price: 12999,
        stock: 50,
        imageUrl: "/images/nike.png",
        brandId: nike.id,
        category: "Sneakers",
        sizes: [7, 8, 9, 10, 11]
      },
      {
        name: "Adidas Yeezy Boost",
        description: "Minimalist white and grey aesthetic. Cloud-like comfort for everyday wear.",
        price: 18999,
        stock: 30,
        imageUrl: "/images/adidas.png",
        brandId: adidas.id,
        category: "Sneakers",
        sizes: [6, 7, 8, 9]
      },
      {
        name: "Puma RS Neon Edition",
        description: "Bold black and neon green futuristic design. Built for speed and style.",
        price: 8999,
        stock: 100,
        imageUrl: "/images/puma.png",
        brandId: puma.id,
        category: "Running",
        sizes: [8, 9, 10, 11, 12]
      }
    ];

    await prisma.product.createMany({
      data: products
    });
    
    console.log('✅ Seeded initial premium products successfully.');
  } catch (error) {
    console.error('❌ Error seeding products:', error);
  }
};

module.exports = seedProducts;
