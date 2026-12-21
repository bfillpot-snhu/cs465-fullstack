const express = require('express');
const trips = require('../controllers/trips');
const auth = require('../controllers/authentication');
const requireAdmin = require('../middleware/require-admin');
const limitAuth = require('../middleware/auth-rate-limit');

const router = express.Router();
router.post('/register', limitAuth, auth.register);
router.post('/login', limitAuth, auth.login);
router.get('/trips', trips.tripsList);
router.get('/trips/:tripCode', trips.tripsFindByCode);
router.post('/trips', requireAdmin, trips.tripsCreate);
router.put('/trips/:tripCode', requireAdmin, trips.tripsUpdate);
router.delete('/trips/:tripCode', requireAdmin, trips.tripsDelete);
router.use((req, res) => res.status(404).json({ message: 'API route not found.' }));

module.exports = router;
