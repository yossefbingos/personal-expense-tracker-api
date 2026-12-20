const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: {
    type: String, required: true, trim: true, lowercase: true, unique: true,
    validate: { validator: validator.isEmail, message: 'Please provide a valid email address' }
  },
  password: {
    type: String, required: true, trim: true, minlength: 8,
    validate: {
      validator(value) { return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).+$/.test(value); },
      message: 'Password must include uppercase, lowercase, number, and special character (!@#$%^&*)'
    }
  },
  age: { type: Number, default: 18, validate: { validator: value => value > 0, message: 'Age must be greater than 0' } },
  monthlyBudget: { type: Number, default: 0, validate: { validator: value => Number.isFinite(value) && value >= 0, message: 'Monthly budget cannot be negative' } },
  tokens: [{ type: String, required: true }]
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    const rounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
    this.password = await bcrypt.hash(this.password, rounds);
  }
  next();
});

userSchema.statics.findByCredentials = async function (email, password) {
  if (typeof email !== 'string' || typeof password !== 'string') throw new Error('Unable to login');
  const user = await this.findOne({ email: String(email || '').trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password.trim(), user.password))) throw new Error('Unable to login');
  return user;
};

userSchema.methods.generateToken = async function () {
  const token = jwt.sign({ _id: this._id.toString() }, process.env.JWT_SECRET, {
    jwtid: randomUUID(), // Keep sessions distinct even within the same second.
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
  this.tokens.push(token);
  await this.save();
  return token;
};

userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.tokens;
  return user;
};

module.exports = mongoose.model('User', userSchema);
