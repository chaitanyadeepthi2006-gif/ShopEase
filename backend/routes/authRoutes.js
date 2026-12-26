const crypto = require('crypto');
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const googleClient = new OAuth2Client();

// Register a new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Always force customer role on public registration (ignore any client-supplied role)
    const newUser = new User({ name, email, password: hashedPassword, role: 'customer' });
    await newUser.save();

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login an existing user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const role = user.role || 'customer';
    const token = jwt.sign(
      { id: user._id, role },
      process.env.JWT_SECRET || 'shopease_secret_key',
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Sign in or register with Google Identity Services ID token
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body || {};
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ error: 'Google credential token is required' });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
      return res.status(500).json({ error: 'Google OAuth is not configured on the server (set GOOGLE_CLIENT_ID in backend/.env)' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email || payload.email_verified === false) {
      return res.status(401).json({ error: 'Invalid or unverified Google account' });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });

    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const randomPassword = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), salt);
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        password: randomPassword,
        role: 'customer',
        authProvider: 'google'
      });
    }

    const role = user.role || 'customer';
    const token = jwt.sign(
      { id: user._id, role },
      process.env.JWT_SECRET || 'shopease_secret_key',
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role }
    });
  } catch (err) {
    res.status(401).json({ error: 'Google Sign-In verification failed' });
  }
});

module.exports = router;
