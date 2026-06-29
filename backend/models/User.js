import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    earnedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: '' },
    email: { type: String, default: '', lowercase: true, index: true },
    photoURL: { type: String, default: '' },
    role: {
      type: String,
      enum: ['student', 'teacher', 'admin'],
      default: 'student',
      index: true,
    },
    provider: { type: String, default: '' },
    // Gamification
    xp: { type: Number, default: 0 },
    level: { type: String, default: 'Student' },
    streak: { type: Number, default: 0 },
    lastActiveAt: { type: Date, default: Date.now },
    badges: { type: [badgeSchema], default: [] },
    // Productivity tracking
    studyMinutes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const LEVELS = [
  { name: 'Student', min: 0 },
  { name: 'Learner', min: 250 },
  { name: 'Genius', min: 750 },
  { name: 'Elite', min: 1800 },
  { name: 'Luffy Master', min: 4000 },
];

export function levelForXp(xp) {
  let current = LEVELS[0].name;
  for (const lvl of LEVELS) {
    if (xp >= lvl.min) current = lvl.name;
  }
  return current;
}

userSchema.methods.addXp = function addXp(amount) {
  this.xp += amount;
  this.level = levelForXp(this.xp);
  return this;
};

export const User = mongoose.model('User', userSchema);
export default User;
