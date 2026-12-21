const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const derive = promisify(scrypt);
const issuer = 'travlr';
const audience = 'travlr-admin';
const algorithm = 'HS256';

function jwtKey() {
  const key = Buffer.from(process.env.JWT_SECRET || '', 'utf8');
  if (key.length < 32) throw new Error('Set JWT_SECRET to a random value of at least 32 bytes.');
  return key;
}

async function digestPassword(password, salt = randomBytes(16).toString('hex')) {
  const hash = await derive(password, salt, 64);
  return { salt, hash: hash.toString('hex') };
}

async function verifyPassword(password, user) {
  // Use the same derivation even for an unknown account.
  const { hash } = await digestPassword(password, user?.salt ?? '00000000000000000000000000000000');
  const actual = Buffer.from(hash, 'hex');
  const stored = Buffer.from(user?.hash ?? '0'.repeat(128), 'hex');
  const matches = actual.length === stored.length && timingSafeEqual(actual, stored);
  return Boolean(user && matches);
}

async function issueToken(user) {
  const { SignJWT } = await import('jose');
  return new SignJWT({ role: user.role, name: user.name })
    .setProtectedHeader({ alg: algorithm, typ: 'JWT' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime('1h')
    .setIssuer(issuer)
    .setAudience(audience)
    .sign(jwtKey());
}

async function verifyToken(token) {
  const { jwtVerify } = await import('jose');
  const { payload } = await jwtVerify(token, jwtKey(), {
    algorithms: [algorithm], issuer, audience, typ: 'JWT',
    requiredClaims: ['sub', 'iat', 'exp', 'role']
  });
  return payload;
}

module.exports = { jwtKey, digestPassword, verifyPassword, issueToken, verifyToken };
