const { test, expect } = require('../../../fixtures/v1.fixture');
const { expectSuccess, expectError, skipIfNafathUnavailable } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v1/schemas');
const errorCodes = require('../../../config/errorCodes');

// GetRandomNumber sends a real Nafath authentication request to the beneficiary.
// Nafath is an external system: when it is unreachable (E0071/E0166) the positive test is skipped.
test.describe('V1 | Contract | GetRandomNumber', () => {
  test('requests a Nafath random number for a beneficiary', { tag: '@smoke' }, async ({ contractService, uploadedContract }) => {
    const res = await contractService.getRandomNumber(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0]);

    skipIfNafathUnavailable(res);
    expectSuccess(res);
    expectSchema(res.body, schemas.getRandomNumber);
    expect(res.data.code).toBe('ACCEPTED');
    expect(res.data.transactionId).toMatch(/^[0-9a-f-]{36}$/i);
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('returns Contract not found (E0005) for an unknown contract number', async ({ contractService }) => {
      const res = await contractService.getRandomNumber('unknown_contract_000', '1010056347');

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('returns HTTP 400 when beneficiaryIdNumber is missing', async ({ contractService }) => {
      const res = await contractService.getRandomNumber('unknown_contract_000', undefined);

      expect(res.status).toBe(400);
    });
  });
});
