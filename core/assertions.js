// Reusable response assertions so specs stay short and consistent.
const { expect, test } = require('@playwright/test');
const errorCodes = require('../config/errorCodes');
const { expectSchema } = require('./schemaValidator');
const { envelope } = require('../test-data/common/envelope.schema');

/**
 * HTTP 200 + standard envelope with succeeded=true and no messages.
 * @param {{ checkBodyHttpCode?: boolean }} [options] set checkBodyHttpCode=false for APIs with the known
 *   "body httpCode is 0" defect (covered by its own known-issue test), so the rest is still verified.
 */
function expectSuccess(res, { checkBodyHttpCode = true } = {}) {
  expect(res.status, `Expected HTTP 200, got ${res.status}: ${res.rawText.slice(0, 300)}`).toBe(200);
  expectSchema(res.body, envelope);
  expect(res.body.succeeded).toBe(true);
  if (checkBodyHttpCode) expect(res.body.httpCode).toBe(200);
  expect(res.messages).toHaveLength(0);
}

/**
 * Failed business call: expected HTTP status, succeeded=false and the expected error code(s).
 * @param {number} status
 * @param {string|string[]} codes one code, or a list of acceptable codes
 */
function expectError(res, status, codes) {
  const accepted = [].concat(codes);
  expect(res.status, `Expected HTTP ${status}, got ${res.status}: ${res.rawText.slice(0, 300)}`).toBe(status);
  expectSchema(res.body, envelope);
  expect(res.body.succeeded).toBe(false);
  expect(res.body.data).toBeNull();
  expect(res.messages.length).toBeGreaterThan(0);
  expect(accepted, `Unexpected error code(s): ${JSON.stringify(res.messages)}`).toContain(res.firstErrorCode);
}

/** Every response should be reasonably fast. */
function expectResponseTimeBelow(res, ms) {
  expect(res.durationMs, `${res.method} ${res.url} took ${res.durationMs}ms`).toBeLessThan(ms);
}

/**
 * GetRandomNumber depends on external systems (Nafath / Nafith) that are often unreachable in UAT/SB.
 * When they are, the test is skipped with a clear reason instead of failing or falsely passing.
 */
function skipIfNafathUnavailable(res) {
  const externalDown = [errorCodes.NAFITH_UNAVAILABLE, errorCodes.TRANSACTION_FAILED];
  test.skip(
    res.status !== 200 && externalDown.includes(res.firstErrorCode),
    `External Nafath/Nafith service unavailable (${res.firstErrorCode}: ${res.messages[0]?.message})`
  );
}

/** Asserts the string is non-empty base64 and returns the decoded bytes. */
function expectBase64(value, label = 'value') {
  expect(typeof value, `${label} should be a string`).toBe('string');
  expect(value.length, `${label} should not be empty`).toBeGreaterThan(0);
  expect(value, `${label} should be base64`).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
  return Buffer.from(value, 'base64');
}

/** Asserts the base64 string is a PDF document. */
function expectBase64Pdf(value, label = 'document') {
  const bytes = expectBase64(value, label);
  expect(bytes.subarray(0, 5).toString('latin1'), `${label} should be a PDF`).toBe('%PDF-');
}

module.exports = {
  expectSuccess,
  expectError,
  expectResponseTimeBelow,
  skipIfNafathUnavailable,
  expectBase64,
  expectBase64Pdf,
};
