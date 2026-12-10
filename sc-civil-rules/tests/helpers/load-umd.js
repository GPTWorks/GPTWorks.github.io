'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadUmd(relativeFromTests) {
  const filename = path.resolve(__dirname, '..', '..', relativeFromTests);
  const code = fs.readFileSync(filename, 'utf8');
  const module = { exports: {} };
  const sandbox = {
    module,
    exports: module.exports,
    globalThis: {},
    console,
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename });
  return module.exports;
}

module.exports = { loadUmd };