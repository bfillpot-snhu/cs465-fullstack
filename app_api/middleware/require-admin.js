const { verifyToken } = require('../auth');

module.exports = async (req, res, next) => {
  const header = req.get('Authorization') || '';
  const match = header.length < 4096 && header.match(/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i);
  if (!match) return res.status(401).json({ message: 'Sign in as an administrator.' });
  try {
    const user = await verifyToken(match[1]);
    if (user.role !== 'admin') return res.status(403).json({ message: 'Administrator access is required.' });
    req.auth = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session is not valid. Sign in again.' });
  }
};
