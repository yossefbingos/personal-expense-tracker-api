require('dotenv').config();
const express = require('express');
const connectDB = require('./db/mongoose');
const userRouter = require('./routers/user');
const expenseRouter = require('./routers/expense');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is required. Copy .env.example to .env and configure it.');
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).send({ error: 'Invalid JSON' });
  next(err);
});
app.use(userRouter);
app.use(expenseRouter);
app.get('/', (req, res) => res.send({ message: 'Personal Expense Tracker API is running' }));
app.use((req, res) => res.status(404).send({ error: 'Route not found' }));

const port = process.env.PORT || 3000;
connectDB()
  .then(() => require('./models/user').init())
  .then(() => app.listen(port, process.env.HOST || '127.0.0.1', () => {
    console.log(`Server is running on port ${port}`);
  }))
  .catch(error => { console.error('Database connection failed:', error.message); process.exit(1); });

module.exports = app;
