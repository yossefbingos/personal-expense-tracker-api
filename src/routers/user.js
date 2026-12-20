const express = require('express');
const User = require('../models/user');
const auth = require('../middleware/auth');

const router = express.Router();
const allowedUpdates = ['username', 'age', 'monthlyBudget', 'password'];

router.post('/users', async (req, res) => {
  try {
    const { username, email, password, age, monthlyBudget } = req.body;
    const user = new User({ username, email, password, age, monthlyBudget });
    await user.save();
    const token = await user.generateToken();
    res.status(201).send({ user, token });
  } catch (error) {
    res.status(400).send({ error: error.code === 11000 ? 'Email already exists' : 'Invalid registration details' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const user = await User.findByCredentials(req.body.email, req.body.password);
    const token = await user.generateToken();
    res.send({ user, token });
  } catch (error) {
    res.status(400).send({ error: 'Unable to login' });
  }
});

router.get('/profile', auth, (req, res) => res.send(req.user));

router.patch('/profile', auth, async (req, res) => {
  const updates = Object.keys(req.body);
  const invalidUpdates = updates.filter(key => !allowedUpdates.includes(key));
  if (invalidUpdates.length) return res.status(400).send({ error: `Invalid updates: ${invalidUpdates.join(', ')}` });
  try {
    updates.forEach(key => { req.user[key] = req.body[key]; });
    await req.user.save();
    res.send(req.user);
  } catch (error) {
    res.status(400).send({ error: 'Invalid profile data' });
  }
});

router.delete('/profile', auth, async (req, res) => {
  try {
    await req.user.deleteOne();
    res.send(req.user);
  } catch (error) {
    res.status(500).send({ error: 'Unable to delete account' });
  }
});

router.delete('/logout', auth, async (req, res) => {
  try {
    req.user.tokens = req.user.tokens.filter(token => token !== req.token);
    await req.user.save();
    res.send({ message: 'Logged out successfully' });
  } catch (error) { res.status(500).send({ error: 'Unable to log out' }); }
});

router.delete('/logoutAll', auth, async (req, res) => {
  try {
    req.user.tokens = [];
    await req.user.save();
    res.send({ message: 'Logged out from all sessions successfully' });
  } catch (error) { res.status(500).send({ error: 'Unable to log out from all sessions' }); }
});

module.exports = router;
