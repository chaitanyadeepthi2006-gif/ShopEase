const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const Category = require('./models/Category');

const categories = [
  { name: 'Electronics', description: 'Headphones, earbuds, wearables, and everyday gadgets' },
  { name: 'Clothing', description: 'Comfortable apparel and timeless wardrobe essentials' },
  { name: 'Accessories', description: 'Wallets, eyewear, and daily carry accessories' },
  { name: 'Home', description: 'Lighting, mugs, and practical essentials for your space' }
];

async function seedCategories() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB (shopease)');

    let added = 0;
    let skipped = 0;

    for (const item of categories) {
      const existing = await Category.findOne({ name: item.name });
      if (existing) {
        console.log(`Skipped (already exists): ${item.name}`);
        skipped++;
        continue;
      }
      await Category.create(item);
      console.log(`Added: ${item.name}`);
      added++;
    }

    console.log(`Done. Added ${added}, skipped ${skipped}.`);
  } catch (err) {
    console.error('Category seeding error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedCategories();
