const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  subject: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  category: {
    type: String,
    enum: ['general', 'billing', 'technical', 'nutrition', 'workout', 'feedback'],
    default: 'general'
  },
  message: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  ticketNumber: {
    type: String,
    unique: true
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'resolved'],
    default: 'open'
  }
}, { timestamps: true });

contactMessageSchema.pre('save', async function() {
  if (!this.ticketNumber) {
    this.ticketNumber = 'NX-' + Math.floor(100000 + Math.random() * 900000);
  }
});

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
