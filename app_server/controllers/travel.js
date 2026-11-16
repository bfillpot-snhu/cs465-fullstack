var fs = require('fs');
var path = require('path');
// Prototype data source for Module Three; replace with a database in Module Four.
exports.travel = function(req, res, next) {
  try {
    var trips = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/trips.json'), 'utf8'));
    res.render('travel', { title: 'Travlr Getaways', trips: trips, layout: false });
  } catch (error) { next(error); }
};
