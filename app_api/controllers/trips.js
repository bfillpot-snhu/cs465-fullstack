const db = require('../../app_server/models/db');
const Trip = require('../../app_server/models/travlr');

const queryTrips = async (req, res, filter, single) => {
  try {
    await db.connect();
    const records = await Trip.find(filter).select('-__v').sort({ name: 1 }).lean().exec();
    if (single && records.length === 0) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    return res.status(200).json(single ? records[0] : records);
  } catch (error) {
    console.error('Could not retrieve Travlr trips:', error.message);
    return res.status(500).json({ message: 'Could not retrieve trips.' });
  }
};

exports.tripsList = (req, res) => queryTrips(req, res, {}, false);
exports.tripsFindByCode = (req, res) => {
  const code = String(req.params.tripCode || '').toUpperCase();
  if (!/^[A-Z0-9-]{3,16}$/.test(code)) {
    return res.status(400).json({ message: 'Invalid trip code.' });
  }
  return queryTrips(req, res, { code }, true);
};
