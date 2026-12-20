const express = require('express');
const mongoose = require('mongoose');
const Expense = require('../models/expense');
const auth = require('../middleware/auth');

const router = express.Router();
const allowedUpdates = ['title', 'amount', 'category', 'notes', 'isPaid'];
router.use('/expenses', auth);

router.post('/expenses', async (req, res) => {
  try {
    // Never trust a client-supplied owner; ownership always comes from the JWT user.
    const { title, amount, category, notes, isPaid } = req.body;
    const expense = new Expense({ title, amount, category, notes, isPaid, owner: req.user._id });
    await expense.save();
    res.status(201).send(expense);
  } catch (error) { res.status(400).send({ error: error.message }); }
});

router.get('/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find({ owner: req.user._id });
    res.send(expenses);
  } catch (error) { res.status(500).send({ error: 'Unable to retrieve expenses' }); }
});

router.get('/expenses/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).send({ error: 'Expense not found' });
  try {
    const expense = await Expense.findOne({ _id: req.params.id, owner: req.user._id });
    if (!expense) return res.status(404).send({ error: 'Expense not found' });
    res.send(expense);
  } catch (error) { res.status(500).send({ error: 'Expense operation failed' }); }
});

router.patch('/expenses/:id', async (req, res) => {
  const updates = Object.keys(req.body);
  const invalidUpdates = updates.filter(key => !allowedUpdates.includes(key));
  if (invalidUpdates.length) return res.status(400).send({ error: `Invalid updates: ${invalidUpdates.join(', ')}` });
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).send({ error: 'Expense not found' });
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id }, req.body,
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).send({ error: 'Expense not found' });
    res.send(expense);
  } catch (error) { res.status(400).send({ error: error.message }); }
});

router.delete('/expenses/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).send({ error: 'Expense not found' });
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!expense) return res.status(404).send({ error: 'Expense not found' });
    res.send(expense);
  } catch (error) { res.status(500).send({ error: 'Expense operation failed' }); }
});

module.exports = router;
