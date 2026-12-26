const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Wishlist = require('../models/Wishlist');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please log in first' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'shopease_secret_key');
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

router.use(authMiddleware);

// GET /api/wishlist
router.get('/', async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.userId }).populate('products');
    if (!wishlist) {
      return res.json({ products: [] });
    }
    res.json(wishlist);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/wishlist/toggle
router.post('/toggle', async (req, res) => {
  try {
    const { productId } = req.body || {};
    if (!productId) {
      return res.status(400).json({ error: 'productId is required' });
    }

    let wishlist = await Wishlist.findOne({ userId: req.userId });
    let wishlisted = false;

    if (!wishlist) {
      wishlist = new Wishlist({ userId: req.userId, products: [productId] });
      wishlisted = true;
    } else {
      const idx = wishlist.products.findIndex(id => id.toString() === productId);
      if (idx >= 0) {
        wishlist.products.splice(idx, 1);
        wishlisted = false;
      } else {
        wishlist.products.push(productId);
        wishlisted = true;
      }
    }

    await wishlist.save();
    await wishlist.populate('products');
    res.json({ wishlisted, products: wishlist.products });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
