const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

const ALLOWED_PAYMENT_METHODS = ['UPI', 'Card', 'COD'];

// Middleware to verify JWT token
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

// POST place a new order from the user's cart
router.post('/', authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty' });
    }

    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity
    }));

    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const { shippingAddress, paymentMethod = 'COD', couponCode } = req.body || {};
    const requiredFields = ['fullName', 'address', 'city', 'state', 'pincode', 'phone'];
    const missingFields = requiredFields.filter(
      field => !shippingAddress || typeof shippingAddress[field] !== 'string' || !shippingAddress[field].trim()
    );
    if (missingFields.length > 0) {
      return res.status(400).json({ error: 'Please fill in all shipping address fields' });
    }
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ error: 'Payment method must be UPI, Card, or COD' });
    }

    const normalizedCode = typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
    let discount = 0;
    if (normalizedCode) {
      if (normalizedCode !== 'SAVE10') {
        return res.status(400).json({ error: 'Invalid promo code' });
      }
      discount = Math.round(subtotal * 0.1 * 100) / 100;
    }
    const deliveryFee = subtotal > 999 ? 0 : 49;
    const totalAmount = Math.round((subtotal - discount + deliveryFee) * 100) / 100;

    const sanitizedAddress = {
      fullName: shippingAddress.fullName.trim(),
      address: shippingAddress.address.trim(),
      city: shippingAddress.city.trim(),
      state: shippingAddress.state.trim(),
      pincode: shippingAddress.pincode.trim(),
      phone: shippingAddress.phone.trim()
    };

    const order = new Order({
      user: req.userId,
      items: orderItems,
      totalAmount,
      shippingAddress: sanitizedAddress
    });

    await order.save();

    const payment = new Payment({
      orderId: order._id,
      userId: req.userId,
      amount: totalAmount,
      method: paymentMethod,
      status: paymentMethod === 'COD' ? 'Pending' : 'Paid'
    });
    await payment.save();

    // Clear the user's cart after placing the order
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: 'Order placed successfully!',
      order,
      payment,
      subtotal,
      deliveryFee,
      discount,
      couponCode: normalizedCode || null
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all orders for the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
