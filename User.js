const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName:  { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:  { type: String, required: true, minlength: 6 },
  dob:       { type: Date },
  gender:    { type: String, enum: ['male', 'female', 'other'] },
  fitnessGoal: { type: String, enum: ['lose_weight', 'build_muscle', 'stay_fit', 'endurance'], default: 'stay_fit' },
  subscription: {
    plan:      { type: String, enum: ['free', 'monthly', 'yearly'], default: 'free' },
    startDate: { type: Date },
    endDate:   { type: Date },
    active:    { type: Boolean, default: false }
  },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
