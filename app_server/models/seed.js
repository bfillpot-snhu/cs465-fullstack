const db = require('./db');
const Trip = require('./travlr');
const sampleTrips = require('../../data/trips.json');

async function seed() {
  await db.connect();
  try {
    await Trip.init();
    for (const trip of sampleTrips) {
      const validated = new Trip(trip);
      await validated.validate();
      await Trip.updateOne({ code: trip.code }, { $set: trip }, {
        upsert: true, runValidators: true
      });
    }
    console.log('Seeded ' + sampleTrips.length + ' sample trips.');
  } finally {
    await db.disconnect();
  }
}

if (require.main === module) {
  seed().catch(error => {
    console.error('Could not seed Travlr:', error.message);
    process.exitCode = 1;
  });
}
module.exports = seed;
