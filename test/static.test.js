// AI-assisted verification for the Module One static-site working draft.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { after, before, test } = require('node:test');
const app = require('../app');

let server;
let base;
before(async () => {
  server = await new Promise(resolve => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

async function filesUnder(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(full) : [full];
  }));
  return nested.flat();
}

test('Express serves the home page and every static file without modifying its bytes', async () => {
  const publicDirectory = path.join(__dirname, '..', 'public');
  const files = await filesUnder(publicDirectory);
  assert.equal(files.length, 35, 'Expected seven HTML pages, one CSS file, and 27 images');
  for (const filename of files) {
    const relative = path.relative(publicDirectory, filename).split(path.sep).join('/');
    const response = await fetch(`${base}/${relative}`);
    assert.equal(response.status, 200, relative);
    assert.equal(response.headers.get('x-powered-by'), 'Express');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await fs.readFile(filename), relative);
  }
  const home = await fetch(base + '/');
  assert.equal(home.status, 200);
  assert.deepEqual(Buffer.from(await home.arrayBuffer()), await fs.readFile(path.join(publicDirectory, 'index.html')));
});

test('unknown paths return 404 and the static mockup does not claim to send contact messages', async () => {
  assert.equal((await fetch(base + '/no-such-course-page')).status, 404);
  assert.equal((await fetch(base + '/index.html', { method: 'POST' })).status, 404);
});
