const express = require('express');
const router = express.Router();
const WorkoutProgress = require('../models/WorkoutProgress');
const { protect } = require('../middleware/auth');

router.post('/start', protect, async (req, res) => {
  try {
    const { workoutId, workoutName } = req.body;
    if (!workoutId || !workoutName) {
      return res.status(400).json({ success: false, message: 'Workout ID and name are required.' });
    }
    const existing = await WorkoutProgress.findOne({ user: req.user._id, workoutId });
    if (existing) return res.json({ success: true, progress: existing, message: 'Already started.' });
    const progress = await WorkoutProgress.create({ user: req.user._id, workoutId, workoutName });
    res.status(201).json({ success: true, progress });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to start workout.' });
  }
});

router.post('/complete', protect, async (req, res) => {
  try {
    const { workoutId } = req.body;
    const progress = await WorkoutProgress.findOneAndUpdate(
      { user: req.user._id, workoutId },
      { completed: true, completedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json({ success: true, progress });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to complete workout.' });
  }
});

router.get('/my-progress', protect, async (req, res) => {
  try {
    const progress = await WorkoutProgress.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, progress });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch progress.' });
  }
});

module.exports = router;
