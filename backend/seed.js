require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Shah', specialization: 'Dermatology', consultationFee: 700, isAvailable: true },
    { name: 'Dr. Patel', specialization: 'Orthopedics', consultationFee: 900, isAvailable: false }
  ]);
  await User.deleteOne({ email: 'doctor@medislot.com' });
  await User.create({ name: 'Doctor Login', email: 'doctor@medislot.com', password: await bcrypt.hash('Doctor@123', 10), phone: '9999999999', role: 'doctor' });
  console.log('Seeded. Doctor login: doctor@medislot.com / Doctor@123');
  process.exit(0);
})();
