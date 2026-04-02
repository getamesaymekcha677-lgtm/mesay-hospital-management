const router = require('express').Router();
const Patient = require('../models/Patient');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

// Get all patients (admin, doctor, nurse, receptionist)
router.get('/', auth, authorize('admin', 'doctor', 'nurse', 'receptionist'), async (req, res) => {
  try {
    const patients = await User.find({ role: 'patient', isActive: true }).select('-password');
    res.json(patients);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get patient profile
router.get('/:id', auth, async (req, res) => {
  try {
    const isOwn = req.user.id === req.params.id;
    const isStaff = ['admin', 'doctor', 'nurse', 'receptionist'].includes(req.user.role);
    if (!isOwn && !isStaff) return res.status(403).json({ message: 'Access forbidden' });

    const user = await User.findById(req.params.id).select('-password');
    const profile = await Patient.findOne({ user: req.params.id });
    res.json({ user, profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create/update patient profile
router.post('/:id/profile', auth, async (req, res) => {
  try {
    const profile = await Patient.findOneAndUpdate(
      { user: req.params.id },
      { ...req.body, user: req.params.id },
      { upsert: true, new: true }
    );
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Register new patient (receptionist, admin)
router.post('/register', auth, authorize('admin', 'receptionist'), async (req, res) => {
  try {
    const { name, email, password, phone, ...profileData } = req.body;
    const user = await User.create({ name, email, password: password || 'Patient@123', role: 'patient', phone });
    const profile = await Patient.create({ user: user._id, ...profileData });
    res.status(201).json({ user, profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
