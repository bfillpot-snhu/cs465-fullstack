const express = require('express');
const trips = require('../controllers/trips');

const router = express.Router();
router.get('/trips', trips.tripsList);
router.get('/trips/:tripCode', trips.tripsFindByCode);
router.use((req, res) => res.status(404).json({ message: 'API route not found.' }));

module.exports = router;
