// Shared fixtures for every API version: environment config + a helper to create fixtures
// that upload a fresh contract before a test.
const base = require('@playwright/test');
const config = require('../config/env.config');

const test = base.test.extend({
  config: async ({}, use) => {
    await use(config);
  },
});

/**
 * Builds a fixture that uploads a contract and hands { contractNumber, beneficiaryIds, payload } to the test.
 * Every version exposes its contract service as the `contractService` fixture.
 * (Playwright reads fixture parameter names from source, so the name must be written literally.)
 * @param {string} method contractService method to call, e.g. 'uploadContract'
 * @param {() => object} buildPayload payload builder
 */
function uploadedContractFixture(method, buildPayload) {
  return async ({ contractService }, use) => {
    const payload = buildPayload();
    const res = await contractService[method](payload);
    base.expect(res.status, `Setup failed - ${method} returned ${res.status}: ${res.rawText}`).toBe(200);
    await use({
      contractNumber: payload.contractNumber,
      beneficiaryIds: payload.contractBeneficiaries.map((b) => b.beneficiaryIdNumber),
      payload,
    });
  };
}

module.exports = { test, expect: base.expect, uploadedContractFixture };
