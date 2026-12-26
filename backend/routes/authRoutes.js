const crypto = require('crypto');
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { isMailConfigured, sendMail } = require('../utils/mailer');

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

// Request password reset email
router.post('/forgot-password', async (req, res) => {
  try {
    const rawEmail = req.body && req.body.email;
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    if (!email) {
      return res.status(400).json({ error: 'Please enter your email address.' });
    }

    if (!isMailConfigured()) {
      return res.status(503).json({
        error: 'Email sending is not configured on the server yet. Please contact support@shopease.com.'
      });
    }

    const genericResponse = {
      message: 'If an account with that email exists, a password reset link has been sent.'
    };

    const user = await User.findOne({ email });
    if (!user) {
      return res.json(genericResponse);
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordToken = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const frontendBase = (process.env.FRONTEND_URL || 'https://shopease-frontend-gvsw.onrender.com').replace(/\/+$/, '');
    const resetUrl = `${frontendBase}/reset-password.html?token=${rawToken}`;

    try {
      await sendMail({
        to: user.email,
        subject: 'Reset your ShopEase password',
        text: `Hi ${user.name || 'there'},\n\nWe received a request to reset your ShopEase password.\nUse the link below within 1 hour to choose a new password:\n\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.\n\n— ShopEase Support`,
        html: `
          <div style="font-family:Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;color:#0f172a;">
            <div style="display:inline-block;padding:8px 14px;border-radius:8px;background:#f0fdfa;color:#0d9488;border:1px solid #99f6e4;font-weight:700;font-size:16px;margin-bottom:16px;">ShopEase</div>
            <h2 style="margin:0 0 12px;font-size:22px;">Reset your password</h2>
            <p style="margin:0 0 16px;color:#475569;font-size:14px;line-height:1.5;">
              Hi ${String(user.name || 'there').replace(/</g, '&lt;').replace(/>/g, '&gt;')}, we received a request to reset your ShopEase account password. Click the button below to choose a new password. This link expires in <strong>1 hour</strong>.
            </p>
            <a href="${resetUrl}" style="display:inline-block;padding:10px 20px;background:#0d9488;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">Reset Password</a>
            <p style="margin:18px 0 0;color:#64748b;font-size:12px;line-height:1.5;">
              If the button doesn't work, paste this link into your browser:<br>
              <a href="${resetUrl}" style="color:#0d9488;word-break:break-all;">${resetUrl}</a>
            </p>
            <p style="margin:16px 0 0;color:#94a3b8;font-size:12px;">If you did not request a password reset, you can safely ignore this email.</p>
          </div>
        `
      });
    } catch (mailErr) {
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();
      console.error('Password reset email error:', mailErr.message);
      return res.status(500).json({ error: 'Could not send reset email. Please try again later.' });
    }

    res.json(genericResponse);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reset password with token
router.post('/reset-password/:token', async (req, res) => {
  try {
    const rawToken = req.params.token;
    const { password } = req.body || {};

    if (!rawToken || typeof rawToken !== 'string') {
      return res.status(400).json({ error: 'Invalid reset token.' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Reset link is invalid or has expired.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: 'Password updated successfully. You can now log in.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
