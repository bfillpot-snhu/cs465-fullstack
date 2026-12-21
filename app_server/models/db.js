const mongoose = require('mongoose');

function connect() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const uri = process.env.MONGODB_URI || 'mongodb://' + host + '/travlr';
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

function disconnect() {
  return mongoose.disconnect();
}

module.exports = { connect, disconnect };
