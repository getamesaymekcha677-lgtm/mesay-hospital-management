// Run: node seed.js
// Creates the default admin user for Mesay Hospital
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email: 'admin@mesayhospital.com' });
  if (existing) {
    console.log('✅ Mesay Hospital admin already exists.');
    process.exit(0);
  }

  await User.create({
    name: 'Mesay Admin',
    email: 'admin@mesayhospital.com',
    password: 'Admin@123',
    role: 'admin',
  });

  console.log('✅ Mesay Hospital Admin created:');
  console.log('   Email:    admin@mesayhospital.com');
  console.log('   Password: Admin@123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
