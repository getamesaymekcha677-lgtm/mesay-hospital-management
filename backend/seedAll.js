require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const users = [
  { name: 'Dr. John Smith',    email: 'doctor@hospital.com',       password: 'Doctor@123',       role: 'doctor',       specialization: 'Cardiology' },
  { name: 'Nurse Mary',        email: 'nurse@hospital.com',         password: 'Nurse@123',        role: 'nurse' },
  { name: 'Reception Alice',   email: 'receptionist@hospital.com',  password: 'Reception@123',    role: 'receptionist' },
  { name: 'Patient Bob',       email: 'patient@hospital.com',       password: 'Patient@123',      role: 'patient' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      await User.create(u);
      console.log(`✅ Created: ${u.email} / ${u.password}`);
    } else {
      console.log(`⚠️  Already exists: ${u.email}`);
    }
  }
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
