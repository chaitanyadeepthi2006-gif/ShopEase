const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Wireless Headphones',
    description: 'Bluetooth over-ear headphones',
    price: 1999,
    category: 'Electronics',
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Bluetooth Earbuds',
    description: 'Compact true wireless earbuds with noise isolation and charging case',
    price: 2499,
    category: 'Electronics',
    stock: 20,
    imageUrl: 'https://images.unsplash.com/photo-1574920162043-b872873f19c8?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Water-resistant smartwatch with heart-rate monitor and step tracking',
    price: 3999,
    category: 'Electronics',
    stock: 12,
    imageUrl: 'https://images.unsplash.com/photo-1660844817855-3ecc7ef21f12?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Cotton Crew Neck T-Shirt',
    description: 'Breathable 100% combed cotton regular-fit everyday t-shirt',
    price: 599,
    category: 'Clothing',
    stock: 40,
    imageUrl: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Denim Jacket',
    description: 'Classic medium-wash button-up denim jacket with chest pockets',
    price: 2199,
    category: 'Clothing',
    stock: 18,
    imageUrl: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Leather Wallet',
    description: 'Slim bifold genuine leather wallet with RFID-blocking lining',
    price: 899,
    category: 'Accessories',
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Polarized Sunglasses',
    description: 'UV400 protective lightweight sunglasses with matte black frame',
    price: 1299,
    category: 'Accessories',
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description: 'Set of 2 handcrafted stoneware mugs (350 ml each), dishwasher safe',
    price: 749,
    category: 'Home',
    stock: 35,
    imageUrl: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'LED Desk Lamp',
    description: 'Adjustable study lamp with 3 brightness levels and USB power cable',
    price: 1499,
    category: 'Home',
    stock: 16,
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80'
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB (shopease)');

    let added = 0;
    let updated = 0;
    let skipped = 0;

    for (const item of sampleProducts) {
      const existing = await Product.findOne({ name: item.name });
      if (!existing) {
        await Product.create(item);
        console.log(`Added: ${item.name}`);
        added++;
      } else if (existing.imageUrl !== item.imageUrl) {
        existing.imageUrl = item.imageUrl;
        await existing.save();
        console.log(`Updated imageUrl: ${item.name}`);
        updated++;
      } else {
        console.log(`Skipped (up to date): ${item.name}`);
        skipped++;
      }
    }

    console.log(`Done. Added ${added}, updated ${updated}, skipped ${skipped}.`);
  } catch (err) {
    console.error('Seeding error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedProducts();
