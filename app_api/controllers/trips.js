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

const fields = {code:16,name:100,length:30,start:32,resort:100,perPerson:15,image:80,description:500,details:1200};
const validCode = /^[A-Z0-9-]{3,16}$/;
function cleanTrip(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('A trip object is required.');
  const out = {};
  for (const [key,max] of Object.entries(fields)) {
    const value = body[key] ?? '';
    if (typeof value !== 'string' || value.trim().length > max || (key !== 'details' && !value.trim())) {
      throw new Error('Check the '+key+' field.');
    }
    out[key] = value.trim();
  }
  out.code = out.code.toUpperCase();
  if (!validCode.test(out.code)) throw new Error('Use 3–16 letters, numbers, or hyphens for the code.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(out.start) || Number.isNaN(Date.parse(out.start)) || new Date(out.start).toISOString().slice(0,10) !== out.start) throw new Error('Enter a valid start date.');
  if (!/^\$?\d+(?:\.\d{2})?$/.test(out.perPerson)) throw new Error('Enter a price such as 849.00.');
  if (!/^[a-zA-Z0-9_-]+\.(png|jpe?g|webp)$/i.test(out.image)) throw new Error('Use a local image filename such as reef1.jpg.');
  return out;
}
function tripWriteError(res,error) {
  if (error.code === 11000) return res.status(409).json({ message: 'That trip code already exists.' });
  if (error.name === 'ValidationError') return res.status(400).json({ message: 'The trip has an invalid field.' });
  return res.status(500).json({ message: 'Could not save the trip change.' });
}
exports.tripsCreate = async (req,res) => {
  let data;
  try { data = cleanTrip(req.body); } catch (error) { return res.status(400).json({ message: error.message }); }
  try {
    await db.connect();
    await Trip.init();
    const trip = await Trip.create(data);
    return res.location('/api/trips/'+trip.code).status(201).json(trip);
  } catch (error) { return tripWriteError(res,error); }
};
exports.tripsUpdate = async (req,res) => {
  const code = (req.params.tripCode || '').toUpperCase();
  if (!validCode.test(code)) return res.status(400).json({ message: 'Invalid trip code.' });
  let data;
  try { data = cleanTrip(req.body); } catch (error) { return res.status(400).json({ message: error.message }); }
  if (data.code !== code) return res.status(400).json({ message: 'The trip code cannot be changed.' });
  try {
    await db.connect();
    const trip = await Trip.findOneAndUpdate({code}, {$set:data}, {new:true,runValidators:true}).lean();
    return trip ? res.json(trip) : res.status(404).json({ message: 'Trip not found.' });
  } catch (error) { return tripWriteError(res,error); }
};
exports.tripsDelete = async (req,res) => {
  const code = (req.params.tripCode || '').toUpperCase();
  if (!validCode.test(code)) return res.status(400).json({ message: 'Invalid trip code.' });
  try {
    await db.connect();
    const removed = await Trip.deleteOne({code});
    return removed.deletedCount ? res.status(204).end() : res.status(404).json({ message: 'Trip not found.' });
  } catch (error) { return tripWriteError(res,error); }
};
