const assert = require('node:assert/strict');

const { shouldStartBackend } = require('../scripts/runtimeMode.js');

const tests = [
  ['uses Vite for local development', () => {
    assert.equal(shouldStartBackend({}), false);
  }],
  ['uses the backend on Render', () => {
    assert.equal(shouldStartBackend({ RENDER: 'true' }), true);
  }],
  ['uses the backend when a hosting port is assigned', () => {
    assert.equal(shouldStartBackend({ PORT: '10000' }), true);
  }],
  ['uses the backend in production mode', () => {
    assert.equal(shouldStartBackend({ NODE_ENV: 'production' }), true);
  }],
];

for (const [name, run] of tests) {
  run();
  console.log('PASS ' + name);
}

console.log(tests.length + ' runtime tests passed');
