const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

const envPath = path.join(__dirname, '..', '.env.local');
const secret = () => randomBytes(32).toString('hex');
const randomPassword = () => 'Travlr-demo-' + randomBytes(12).toString('hex') + '!';
try {
  fs.writeFileSync(envPath, [
    'MONGODB_URI=mongodb://127.0.0.1:27017/travlr_module7_demo',
    'JWT_SECRET=' + secret(),
    'TRAVLR_ADMIN_SETUP_KEY=' + secret(),
    'TRAVLR_DEMO_PASSWORD=' + randomPassword(),
    ''
  ].join('\n'), { flag: 'wx', mode: 0o600 });
  console.log('Created a local configuration. Keep .env.local private.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}
process.loadEnvFile(envPath);
require('./create-demo-admin');
