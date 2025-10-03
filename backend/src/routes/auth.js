const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');

const User = require('../models/User');

const registerSchema = Joi.object({ email: Joi.string().email().required(), password: Joi.string().min(6).required(), name: Joi.string().allow('', null), role: Joi.string().valid('customer','business').default('customer') });
const loginSchema = Joi.object({ email: Joi.string().email().required(), password: Joi.string().required() });

router.post('/register', async (req, res) => {
  const { error, value } = registerSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });
  let { email, password, name, role } = value;
  // For safety: disallow creating business accounts unless explicitly enabled in env
  if (role === 'business' && process.env.ALLOW_BUSINESS_REGISTRATION !== 'true') {
    role = 'customer';
  }
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'User already exists' });
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const user = await User.create({ email, passwordHash, name, role });
  console.log('Registered user:', { id: user._id.toString(), email: user.email, role: user.role });
  if (!process.env.JWT_SECRET) console.warn('WARNING: JWT_SECRET is not set. Using dev_secret which is insecure for production.');
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.status(201).json({ token, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  const { error, value } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });
  const { email, password } = value;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
  if (!process.env.JWT_SECRET) console.warn('WARNING: JWT_SECRET is not set. Using dev_secret which is insecure for production.');
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.json({ token, user: { id: user._id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
