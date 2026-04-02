const router = require('express').Router();
const MedicalRecord = require('../models/MedicalRecord');
const { auth, authorize } = require('../middleware/auth');

// Get records
router.get('/', auth, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') filter.patient = req.user.id;
    else if (req.user.role === 'doctor') filter.doctor = req.user.id;

    const { patientId } = req.query;
    if (patientId && ['admin', 'doctor', 'nurse'].includes(req.user.role))
      filter.patient = patientId;

    const records = await MedicalRecord.find(filter)
      .populate('patient', 'name')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create record (doctor only)
router.post('/', auth, authorize('doctor'), async (req, res) => {
  try {
    const record = await MedicalRecord.create({ ...req.body, doctor: req.user.id });
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update record (doctor, nurse for vitals/notes)
router.put('/:id', auth, authorize('doctor', 'nurse'), async (req, res) => {
  try {
    const record = await MedicalRecord.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
