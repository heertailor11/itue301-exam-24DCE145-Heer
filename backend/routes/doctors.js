const router = require('express').Router();
const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');
const KEY = 'doctors:all';

router.get('/', asyncHandler(async (req, res) => {
  const cached = cache.get(KEY);
  if (cached) { res.set('X-Cache', 'HIT'); return res.json({ success: true, doctors: cached }); }
  const doctors = await Doctor.find().lean();
  cache.set(KEY, doctors);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, doctors });
}));

router.patch('/:id', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const doc = await Doctor.findById(req.params.id);
  if (!doc) return res.status(404).json({ success: false, message: 'Doctor not found' });
  doc.isAvailable = !doc.isAvailable;
  await doc.save();
  cache.del(KEY); // invalidate
  res.json({ success: true, doctor: doc });
}));

module.exports = router;
