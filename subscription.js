const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.post('/select', protect, async (req, res) => {
  try {
    const { plan } = req.body;
    if (!['monthly', 'yearly'].includes(plan)) {
      return res.status(400).json({ success: false, message: 'Invalid plan selected.' });
    }
    const startDate = new Date();
    const endDate = new Date();
    if (plan === 'monthly') endDate.setMonth(endDate.getMonth() + 1);
    if (plan === 'yearly')  endDate.setFullYear(endDate.getFullYear() + 1);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { subscription: { plan, startDate, endDate, active: true } },
      { new: true }
    ).select('-password');

    res.json({ success: true, message: `${plan} plan activated!`, subscription: user.subscription });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update subscription.' });
  }
});

router.post('/cancel', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      subscription: { plan: 'free', active: false }
    });
    res.json({ success: true, message: 'Subscription cancelled.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to cancel subscription.' });
  }
});

router.get('/status', protect, async (req, res) => {
  res.json({ success: true, subscription: req.user.subscription });
});

module.exports = router;
