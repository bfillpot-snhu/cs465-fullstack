const mongoose = require('mongoose');
const db = require('../app_server/models/db');
const User = require('../app_server/models/user');
const {digestPassword, jwtKey} = require('../app_api/auth');

async function run() {
  const email = 'travlr-admin@example.test';
  const password = process.env.TRAVLR_DEMO_PASSWORD;
  if (!password || password.length < 12) throw new Error('Set a local demo password by running npm run setup:demo.');
  jwtKey();
  await db.connect();
  await User.init();
  const passwordFields = await digestPassword(password);
  await User.updateOne({email}, {$set: {name: 'Travlr Demo Admin', role: 'admin', ...passwordFields}}, {upsert: true, runValidators: true});
  console.log('Local demo login: ' + email);
  console.log('Local demo password: ' + password);
}
run().catch(err => {
  console.error(err.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
