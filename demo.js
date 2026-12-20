// Local recording session. No .env edits, downloads or database resets.
const { randomBytes } = require('node:crypto');
const packages = Object.keys(require('./package.json').dependencies);
const missing = packages.filter(name => {
  try { require.resolve(name); return false; } catch { return true; }
});
if (missing.length) {
  console.error('Missing Node packages: ' + missing.join(', '));
  console.error('Use a project folder with the dependencies already available. Nothing was installed.');
  process.exit(1);
}

Object.assign(process.env, {
  HOST: '127.0.0.1',
  PORT: '3000',
  MONGODB_URL: 'mongodb://127.0.0.1:27017/expense_tracker_film?serverSelectionTimeoutMS=5000',
  JWT_SECRET: randomBytes(48).toString('hex'),
  JWT_EXPIRES_IN: '1h',
  BCRYPT_SALT_ROUNDS: '10'
});
console.log('Demo database: expense_tracker_film | http://127.0.0.1:3000');
require('./src/app');
