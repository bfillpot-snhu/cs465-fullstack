var router = require('express').Router();
var controller = require('../controllers/travel');
router.get('/', controller.travel);
module.exports = router;
