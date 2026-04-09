const mongoose = require('mongoose');

const bmiRecordSchema = new mongoose.Schema({
  user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  weight: { type: Number, required: true },
  height: { type: Number, required: true },
  bmi:    { type: Number, required: true },
  category: { type: String, required: true },
  unit:   { type: String, enum: ['metric', 'imperial'], default: 'metric' },
  age:    { type: Number },
  gender: { type: String },
  recordedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BmiRecord', bmiRecordSchema);
