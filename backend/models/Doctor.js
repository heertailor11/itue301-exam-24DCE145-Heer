const mongoose = require('mongoose');
const doctorSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'] },
  specialization: { type: String, required: [true, 'Specialization is required'] },
  consultationFee: { type: Number, required: [true, 'Fee is required'], min: [100, 'Fee min 100'], max: [5000, 'Fee max 5000'] },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Doctor', doctorSchema);
