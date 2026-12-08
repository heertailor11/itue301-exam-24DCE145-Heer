const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

router.post('/register', asyncHandler(async (req, res) => {
  const { name, password } = req.body;
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body.phone === 'string' && req.body.phone.trim()
    ? req.body.phone.trim()
    : undefined;
  if (!name || !email)
    return res.status(400).json({ success: false, message: 'Name and email are required' });
  if (!password || password.length < 6)
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash, phone, role: 'patient' }); // role forced
  res.status(201).json({ success: true, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  if (!['patient', 'doctor'].includes(role))
    return res.status(400).json({ success: false, message: 'Select a valid account type' });
  if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password)) || user.role !== role)
    return res.status(401).json({ success: false, message: 'Invalid credentials or selected account type' });
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));

module.exports = router;
