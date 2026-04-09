const express = require('express');
const router = express.Router();
const ContactMessage = require('../models/ContactMessage');
const { protect } = require('../middleware/auth');

router.post('/send', async (req, res) => {
  try {
    const { name, email, subject, category, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, subject and message are required.' });
    }
    if (message.trim().length < 20) {
      return res.status(400).json({ success: false, message: 'Message must be at least 20 characters.' });
    }

    let userId = null;
    const authHeader = req.cookies?.nexfit_token;
    if (authHeader) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(authHeader, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch (_) {}
    }

    const contact = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      category: category || 'general',
      message: message.trim(),
      userId
    });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully.',
      ticketNumber: contact.ticketNumber
    });
  } catch (err) {
    console.error('Contact send error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

router.get('/messages', protect, async (req, res) => {
  try {
    const messages = await ContactMessage.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
