var router = require('express').Router();
var controller = require('../controllers/main');
router.get('/', controller.index);
module.exports = router;
