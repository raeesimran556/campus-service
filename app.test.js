'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { add, createApp, getService, services } = require('./app');

test('original add helper remains compatible', () => {
  assert.equal(add(2, 3), 5);
  assert.equal(add(0, -4), -4);
  assert.equal(add(1e100, 1e100), 2e100);
  assert.equal(add('campus', ' service'), 'campus service');
});

test('catalog has three campus services and finds a valid identifier', () => {
  assert.equal(services.length, 3);
  assert.equal(getService('library').name, 'Library');
  assert.equal(getService('missing'), null);
});

test('getService handles empty, missing and non-string inputs', () => {
  assert.equal(getService(''), null);
  assert.equal(getService(null), null);
  assert.equal(getService('x'.repeat(10000)), null);
});

test('HTTP endpoints return health, catalog, details and error responses', async (t) => {
  const server = createApp({ message: 'Testing <campus> & services' });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;

  const health = await fetch(`${base}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });
  const root = await fetch(base);
  assert.equal((await root.json()).message, 'Testing <campus> & services');
  const list = await fetch(`${base}/api/services`);
  assert.equal((await list.json()).services.length, 3);
  const item = await fetch(`${base}/api/services/library`);
  assert.equal((await item.json()).service.id, 'library');
  assert.equal((await fetch(`${base}/api/services/not-real`)).status, 404);
  assert.equal((await fetch(`${base}/api/services/%E0`)).status, 400);
  assert.equal((await fetch(`${base}/unknown`)).status, 404);
  const method = await fetch(`${base}/health`, { method: 'POST' });
  assert.equal(method.status, 405);
  assert.equal(method.headers.get('allow'), 'GET');
});
