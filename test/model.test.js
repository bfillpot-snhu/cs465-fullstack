const { test } = require('node:test');
const assert = require('node:assert/strict');
const Trip = require('../app_server/models/travlr');
const trips = require('../data/trips.json');

test('the three seed records have distinct trip codes and satisfy validation', () => {
  assert.equal(new Set(trips.map(t => t.code)).size, 3);
  for (const trip of trips) {
    const record = new Trip(trip);
    assert.equal(record.validateSync(), undefined);
    assert.equal(typeof record.toJSON().start.toISOString(), 'string');
  }
});

test('schema rejects missing code, invalid start date, and invalid price', () => {
  const record = new Trip({ ...trips[0], code: '', start: 'not a date', perPerson: 'free' });
  assert.deepEqual(Object.keys(record.validateSync().errors).sort(), ['code','perPerson','start']);
});
