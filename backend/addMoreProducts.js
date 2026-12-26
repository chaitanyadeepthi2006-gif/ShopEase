const mongoose = require('mongoose');
require('dotenv').config();
const Product = require('./models/Product');

const imageMap = [
  { name: 'Fitness Smartwatch Pro', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' },
  { name: 'Denim Trucker Jacket', url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80' },
  { name: 'Polarized Aviator Sunglasses', url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80' },
  { name: 'Minimalist Desk Lamp', url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80' },
  { name: 'Running Mesh Sneakers', url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80' },
  { name: 'Canvas Low-Top Sneakers', url: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80' },
  { name: 'Shea Butter Hand Cream', url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80' },
  { name: 'Non-Slip Yoga Mat (6mm)', url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80' },
  { name: 'Pastel Highlighter Set (6 pcs)', url: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80' },
  { name: 'Canvas Weekender Duffel Bag', url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80' },
];

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    for (const item of imageMap) {
      await Product.updateOne(
        { name: item.name },
        { $set: { imageUrl: item.url } } // <-- change 'imageUrl' if your Product.js uses a different name
      );
    }
    console.log('Updated all 9 product images!');
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

run();