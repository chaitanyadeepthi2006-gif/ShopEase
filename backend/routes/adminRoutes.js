const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Order = require('../models/Order');
const Product = require('../models/Product');

const ALLOWED_STATUSES = ['Placed', 'Shipped', 'Delivered'];

// Middleware to verify JWT token and admin role
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please log in first' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'shopease_secret_key');
    req.user = decoded;
    req.userId = decoded.id;

    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

router.use(authMiddleware);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [orders, products] = await Promise.all([
      Order.find({}, 'totalAmount'),
      Product.find({}, 'name category stock price')
    ]);

    const totalRevenue = orders.reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0);
    const totalOrders = orders.length;
    const activeProducts = products.length;
    const lowStockProducts = products
      .filter(product => (Number(product.stock) || 0) <= 5)
      .sort((a, b) => a.stock - b.stock);

    res.json({
      totalRevenue,
      totalOrders,
      activeProducts,
      lowStockCount: lowStockProducts.length,
      lowStockProducts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/orders
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/admin/orders/:id/status
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}` });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/admin/products
router.post('/products', async (req, res) => {
  try {
    const { name, price, category, stock, description, imageUrl } = req.body || {};
    const parsedPrice = Number(price);
    const parsedStock = stock === undefined || stock === '' ? 0 : Number(stock);

    if (!name || !String(name).trim() || !category || !String(category).trim() || !description || !String(description).trim()) {
      return res.status(400).json({ error: 'Name, category, and description are required' });
    }
    if (price === undefined || price === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ error: 'Valid non-negative price is required' });
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      return res.status(400).json({ error: 'Valid non-negative stock is required' });
    }

    const product = new Product({
      name: String(name).trim(),
      price: parsedPrice,
      category: String(category).trim(),
      stock: parsedStock,
      description: String(description).trim(),
      imageUrl: imageUrl ? String(imageUrl).trim() : ''
    });

    const saved = await product.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/admin/products/:id
router.put('/products/:id', async (req, res) => {
  try {
    const { name, price, category, stock, description, imageUrl } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ error: 'Name cannot be empty' });
      updates.name = String(name).trim();
    }
    if (category !== undefined) {
      if (!String(category).trim()) return res.status(400).json({ error: 'Category cannot be empty' });
      updates.category = String(category).trim();
    }
    if (description !== undefined) {
      if (!String(description).trim()) return res.status(400).json({ error: 'Description cannot be empty' });
      updates.description = String(description).trim();
    }
    if (price !== undefined) {
      const parsedPrice = Number(price);
      if (price === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ error: 'Valid non-negative price is required' });
      }
      updates.price = parsedPrice;
    }
    if (stock !== undefined) {
      const parsedStock = Number(stock);
      if (stock === '' || Number.isNaN(parsedStock) || parsedStock < 0) {
        return res.status(400).json({ error: 'Valid non-negative stock is required' });
      }
      updates.stock = parsedStock;
    }
    if (imageUrl !== undefined) {
      updates.imageUrl = String(imageUrl).trim();
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/admin/products/:id
router.delete('/products/:id', async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
