const router = require('express').Router();
const Appointment = require('../models/Appointment');
const { auth, authorize } = require('../middleware/auth');

// Get appointments based on role
router.get('/', auth, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') filter.patient = req.user.id;
    else if (req.user.role === 'doctor') filter.doctor = req.user.id;
    // admin, nurse, receptionist see all

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name specialization')
      .populate('department', 'name')
      .sort({ date: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Book appointment (patient, receptionist, admin)
router.post('/', auth, async (req, res) => {
  try {
    const data = req.body;
    if (req.user.role === 'patient') data.patient = req.user.id;
    const appointment = await Appointment.create(data);
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update appointment status
router.patch('/:id', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('patient', 'name').populate('doctor', 'name');
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete appointment (admin, receptionist)
router.delete('/:id', auth, authorize('admin', 'receptionist'), async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Appointment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
