// Script to create the single professor account if not exists
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/courses';
const PROFESSOR_EMAIL = process.env.PROFESSOR_EMAIL || 'professor@site.com';
const PROFESSOR_PASSWORD = process.env.PROFESSOR_PASSWORD || 'prof12345';

async function createProfessor() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const existing = await User.findOne({ email: PROFESSOR_EMAIL });
  if (existing) {
    console.log('Professor already exists:', PROFESSOR_EMAIL);
    process.exit(0);
  }
  const hashed = await bcrypt.hash(PROFESSOR_PASSWORD, 10);
  const prof = new User({ name: 'Professor', email: PROFESSOR_EMAIL, password: hashed, role: 'professor' });
  await prof.save();
  console.log('Professor created:', PROFESSOR_EMAIL);
  process.exit(0);
}

createProfessor().catch(err => {
  console.error('Error creating professor:', err);
  process.exit(1);
});
