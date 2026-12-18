const assert = require('node:assert/strict');

const { createAllowedOrigins, normalizeOrigin } = require('../src/middlewares/originPolicy.js');

const tests = [
  ['normalizes configured origins with trailing slashes and paths', () => {
    const origins = createAllowedOrigins(
      ' https://samchat-uz.otawo54.workers.dev/, https://preview.example.test/app/ ',
    );

    assert.equal(origins.has('https://samchat-uz.otawo54.workers.dev'), true);
    assert.equal(origins.has('https://preview.example.test'), true);
  }],
  ['keeps local development origins available', () => {
    const origins = createAllowedOrigins('');

    assert.equal(origins.has('http://localhost:5173'), true);
    assert.equal(origins.has('http://127.0.0.1:5500'), true);
  }],
  ['normalizes malformed values conservatively without trailing slashes', () => {
    assert.equal(normalizeOrigin('  invalid-origin///  '), 'invalid-origin');
  }],
];

for (const [name, run] of tests) {
  run();
  console.log('PASS ' + name);
}

console.log(tests.length + ' tests passed');
