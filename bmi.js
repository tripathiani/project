const express = require('express');
const router = express.Router();
const BmiRecord = require('../models/BmiRecord');
const { protect } = require('../middleware/auth');

router.post('/save', protect, async (req, res) => {
  try {
    const { weight, height, bmi, category, unit, age, gender } = req.body;
    if (!weight || !height || !bmi || !category) {
      return res.status(400).json({ success: false, message: 'Missing required BMI data.' });
    }
    const record = await BmiRecord.create({
      user: req.user._id,
      weight, height, bmi, category, unit, age, gender
    });
    res.status(201).json({ success: true, record });
  } catch (err) {
    console.error('BMI save error:', err);
    res.status(500).json({ success: false, message: 'Failed to save BMI record.' });
  }
});

router.get('/history', protect, async (req, res) => {
  try {
    const records = await BmiRecord.find({ user: req.user._id })
      .sort({ recordedAt: -1 })
      .limit(20);
    res.json({ success: true, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch BMI history.' });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const record = await BmiRecord.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found.' });
    res.json({ success: true, message: 'Record deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete record.' });
  }
});

module.exports = router;
