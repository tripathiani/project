const mongoose = require('mongoose');

const workoutProgressSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  workoutId:   { type: String, required: true },
  workoutName: { type: String, required: true },
  workoutType: { type: String, enum: ['Strength','Cardio','HIIT','Flexibility','Core','Full Body'], default: 'Strength' },
  durationMin: { type: Number, default: 0 },
  caloriesBurned: { type: Number, default: 0 },
  restSecAvg:  { type: Number, default: 0 },
  completed:   { type: Boolean, default: false },
  completedAt: { type: Date },
  createdAt:   { type: Date, default: Date.now }
});

module.exports = mongoose.model('WorkoutProgress', workoutProgressSchema);
