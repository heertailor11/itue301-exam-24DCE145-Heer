const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../utils/asyncHandler');
const events = require('../events/appointmentEvents');
const mongoose = require('mongoose');

const ORDER = ['booked', 'checked-in', 'in-consultation', 'completed'];

router.post('/', authGuard, authorize('patient'), validateAppointment, asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable)
    return res.status(400).json({ success: false, message: 'Doctor not found or not available' });

  const day = new Date(date); day.setUTCHours(0, 0, 0, 0); // midnight UTC

  const clash = await Appointment.findOne({ doctorId, date: day, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) return res.status(409).json({ success: false, message: 'This slot is already booked' });

  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee; // server-side
  const appointmentNo = 'MS' + Date.now() + Math.floor(100 + Math.random() * 900);

  const appt = await Appointment.create({ appointmentNo, patientId: req.user.id, doctorId, date: day, timeSlot, visitType, fee });

  events.emit('appointment-booked', { appointmentNo, doctorName: doctor.name, date: day.toISOString().slice(0, 10), timeSlot });
  res.status(201).json({ success: true, appointment: appt }); // no waiting for reminder
}));

router.get('/my', authGuard, authorize('patient'), asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 }).populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
}));

router.get('/doctor', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const appointments = await Appointment.find()
    .sort({ date: 1, timeSlot: 1 })
    .populate('patientId', 'name email phone')
    .populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
}));

router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid id' });
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (String(appt.patientId) !== req.user.id) return res.status(403).json({ success: false, message: 'Not your appointment' });
  if (appt.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  appt.status = 'cancelled';
  await appt.save();
  await appt.populate('doctorId', 'name specialization');
  res.json({ success: true, appointment: appt });
}));

router.patch('/:id/status', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid id' });
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (appt.status === 'cancelled')
    return res.status(400).json({ success: false, message: 'Cannot move cancelled appointments' });
  const idx = ORDER.indexOf(appt.status);
  if (idx === -1 || idx === ORDER.length - 1)
    return res.status(400).json({ success: false, message: `Cannot move from ${appt.status}` });
  const next = ORDER[idx + 1];
  if (req.body.status && req.body.status !== next)
    return res.status(400).json({ success: false, message: `Invalid move. Next status must be ${next}` });
  appt.status = next;
  await appt.save();
  res.json({ success: true, appointment: appt });
}));

module.exports = router;
