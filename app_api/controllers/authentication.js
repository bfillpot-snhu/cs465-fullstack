const { timingSafeEqual } = require('node:crypto');
const db = require('../../app_server/models/db');
const User = require('../../app_server/models/user');
const { jwtKey, digestPassword, verifyPassword, issueToken } = require('../auth');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readCredentials(body) {
  if (typeof body?.email !== 'string' || typeof body?.password !== 'string') return null;
  const email = body.email.trim().toLowerCase();
  const { password } = body;
  if (email.length > 254 || !emailPattern.test(email) || password.length < 12 || password.length > 128) return null;
  return { email, password };
}

function canRegister(req) {
  const key = process.env.TRAVLR_ADMIN_SETUP_KEY || '';
  const supplied = req.get('X-Travlr-Setup-Key') || '';
  if (key.length < 24 || supplied.length > 256) return false;
  const correct = Buffer.from(key);
  const received = Buffer.from(supplied);
  return correct.length === received.length && timingSafeEqual(correct, received);
}

function authUnavailable(res) {
  return res.status(503).json({ message: 'Authentication is temporarily unavailable. Check server settings.' });
}

exports.register = async (req, res) => {
  // A publicly reachable registration endpoint must not mint admin access for anyone.
  if (!canRegister(req)) return res.status(403).json({ message: 'Administrator enrollment is not enabled for this request.' });
  const credentials = readCredentials(req.body);
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!credentials || !name || name.length > 80) {
    return res.status(400).json({ message: 'Enter a name, a valid email, and a 12–128 character password.' });
  }
  try {
    jwtKey();
    await db.connect();
    await User.init();
    const protection = await digestPassword(credentials.password);
    const user = await User.create({ email: credentials.email, name, ...protection });
    return res.status(201).json({ token: await issueToken(user) });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'That account already exists.' });
    return authUnavailable(res);
  }
};

exports.login = async (req, res) => {
  const credentials = readCredentials(req.body);
  if (!credentials) return res.status(400).json({ message: 'Enter a valid email and password.' });
  try {
    jwtKey();
    await db.connect();
    const user = await User.findOne({ email: credentials.email }).select('+salt +hash').exec();
    if (!(await verifyPassword(credentials.password, user)) || user.role !== 'admin') {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    return res.status(200).json({ token: await issueToken(user) });
  } catch {
    return authUnavailable(res);
  }
};
