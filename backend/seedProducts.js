const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Bluetooth Earbuds',
    description: 'Compact true wireless earbuds with noise isolation and charging case',
    price: 2499,
    category: 'Electronics',
    stock: 20,
    image: ''
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Water-resistant smartwatch with heart-rate monitor and step tracking',
    price: 3999,
    category: 'Electronics',
    stock: 12,
    image: ''
  },
  {
    name: 'Cotton Crew Neck T-Shirt',
    description: 'Breathable 100% combed cotton regular-fit everyday t-shirt',
    price: 599,
    category: 'Clothing',
    stock: 40,
    image: ''
  },
  {
    name: 'Denim Jacket',
    description: 'Classic medium-wash button-up denim jacket with chest pockets',
    price: 2199,
    category: 'Clothing',
    stock: 18,
    image: ''
  },
  {
    name: 'Leather Wallet',
    description: 'Slim bifold genuine leather wallet with RFID-blocking lining',
    price: 899,
    category: 'Accessories',
    stock: 30,
    image: ''
  },
  {
    name: 'Polarized Sunglasses',
    description: 'UV400 protective lightweight sunglasses with matte black frame',
    price: 1299,
    category: 'Accessories',
    stock: 25,
    image: ''
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description: 'Set of 2 handcrafted stoneware mugs (350 ml each), dishwasher safe',
    price: 749,
    category: 'Home',
    stock: 35,
    image: ''
  },
  {
    name: 'LED Desk Lamp',
    description: 'Adjustable study lamp with 3 brightness levels and USB power cable',
    price: 1499,
    category: 'Home',
    stock: 16,
    image: ''
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB (shopease)');

    let added = 0;
    let skipped = 0;

    for (const item of sampleProducts) {
      const existing = await Product.findOne({ name: item.name });
      if (existing) {
        console.log(`Skipped (already exists): ${item.name}`);
        skipped++;
        continue;
      }
      await Product.create(item);
      console.log(`Added: ${item.name}`);
      added++;
    }

    console.log(`Done. Added ${added}, skipped ${skipped}.`);
  } catch (err) {
    console.error('Seeding error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedProducts();
