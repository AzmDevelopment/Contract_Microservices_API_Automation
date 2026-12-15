const { test, expect } = require('../../../fixtures/v2.fixture');
const { expectSuccess, expectError } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v2/schemas');
const errorCodes = require('../../../config/errorCodes');

// V2 (IAM) returns the random number synchronously: { transactionId, random }.
test.describe('V2 | Contract | GetRandomNumber', () => {
  test('returns a transaction id and random number for a beneficiary', { tag: '@smoke' }, async ({ contractService, uploadedContract }) => {
    const res = await contractService.getRandomNumber(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0]);

    expectSuccess(res);
    expectSchema(res.body, schemas.getRandomNumber);
    const random = Number(res.data.random);
    expect(random).toBeGreaterThanOrEqual(0);
    expect(random).toBeLessThanOrEqual(99);
  });

  test('returns a new transaction on each request', async ({ contractService, uploadedTemplateContract }) => {
    const { contractNumber, beneficiaryIds } = uploadedTemplateContract;

    const first = await contractService.getRandomNumber(contractNumber, beneficiaryIds[0]);
    const second = await contractService.getRandomNumber(contractNumber, beneficiaryIds[0]);

    expectSuccess(first);
    expectSuccess(second);
    expect(second.data.transactionId).not.toBe(first.data.transactionId);
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('returns Contract not found (E0005) for an unknown contract number', async ({ contractService }) => {
      const res = await contractService.getRandomNumber('unknown_contract_000', '1010056347');

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('returns E0005 for a beneficiary that is not on the contract', async ({ contractService, uploadedContract }) => {
      const res = await contractService.getRandomNumber(uploadedContract.contractNumber, '1999999999');

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('returns HTTP 400 when beneficiaryIdNumber is missing', async ({ contractService, uploadedContract }) => {
      const res = await contractService.getRandomNumber(uploadedContract.contractNumber, undefined);

      expect(res.status).toBe(400);
    });
  });
});
