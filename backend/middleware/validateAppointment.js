const mongoose = require('mongoose');
const { SLOTS } = require('../models/Appointment');
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const bad = (m) => res.status(400).json({ success: false, message: m });
  if (!mongoose.isValidObjectId(doctorId)) return bad('Invalid doctorId');
  if (!date || isNaN(new Date(date).getTime())) return bad('Invalid date');
  const d = new Date(date); d.setUTCHours(0, 0, 0, 0);
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  if (d < today) return bad('Date cannot be in the past');
  if (!SLOTS.includes(timeSlot)) return bad('Invalid time slot');
  if (visitType && !['in-person', 'video'].includes(visitType)) return bad('Invalid visit type');
  next();
};
