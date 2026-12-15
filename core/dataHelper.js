// Shared test-data helpers used by every API version's data builder.
const fs = require('fs');
const path = require('path');

const TEST_DATA_DIR = path.resolve(__dirname, '..', 'test-data');

/** Reads test-data/<version>/payloads/<file> as a fresh object (safe to mutate). */
function loadPayload(version, file) {
  return JSON.parse(fs.readFileSync(path.join(TEST_DATA_DIR, version, 'payloads', file), 'utf8'));
}

let counter = 0;
/** Unique contract number per call, e.g. auto_v2_mxoe1a2b3c1 - lets the suite run repeatedly. */
function uniqueContractNumber(prefix = 'auto') {
  counter += 1;
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}_${stamp}${rand}${counter}`;
}

module.exports = { loadPayload, uniqueContractNumber };
