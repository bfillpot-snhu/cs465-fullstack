const db = require('./db');
const Trip = require('./travlr');

async function inspect() {
  await db.connect();
  try {
    const trips = await Trip.find({}).select('-__v').sort({code: 1}).lean().exec();
    console.log(JSON.stringify(trips, null, 2));
  } finally {
    await db.disconnect();
  }
}

inspect().catch(error => {
  console.error('Could not inspect Travlr:', error.message);
  process.exitCode = 1;
});
