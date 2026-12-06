'use strict';

const { describe, test } = require('node:test');
const assert = require('node:assert');
const { createServer } = require('../src/server');
const { version } = require('../package.json');

async function get(server, path) {
  const { port } = server.address();
  const res = await fetch(`http://127.0.0.1:${port}${path}`);
  return { status: res.status, body: await res.json() };
}

// Un describe() produit un <testsuite> dans le rapport JUnit envoyé à ServiceNow.
describe('patch-relay-simplified', () => {
  test('GET /health renvoie ok et la version', async () => {
    const server = createServer().listen(0);
    try {
      const { status, body } = await get(server, '/health');
      assert.strictEqual(status, 200);
      assert.deepStrictEqual(body, { status: 'ok', version });
    } finally {
      server.close();
    }
  });

  test('GET /version renvoie la version du package', async () => {
    const server = createServer().listen(0);
    try {
      const { status, body } = await get(server, '/version');
      assert.strictEqual(status, 200);
      assert.strictEqual(body.version, version);
    } finally {
      server.close();
    }
  });

  test('GET /ping renvoie pong', async () => {
    const server = createServer().listen(0);
    try {
      const { port } = server.address();
      const res = await fetch(`http://127.0.0.1:${port}/ping`);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(await res.text(), 'pong');
    } finally {
      server.close();
    }
  });

  test('route inconnue : 404', async () => {
    const server = createServer().listen(0);
    try {
      const { status } = await get(server, '/nope');
      assert.strictEqual(status, 404);
    } finally {
      server.close();
    }
  });
});
