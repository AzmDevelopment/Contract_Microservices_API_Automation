const { test, expect } = require('../../../fixtures/v3.fixture');
const v3Data = require('../../../test-data/v3/dataBuilder');
const { expectSuccess, expectError } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v3/schemas');
const errorCodes = require('../../../config/errorCodes');

test.describe('V3 | Contract | GetTermsAndConditions', () => {
  test('returns the terms and conditions for a beneficiary', { tag: '@smoke' }, async ({ contractService, uploadedContract }) => {
    const res = await contractService.getTermsAndConditions(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0]);

    expectSuccess(res);
    expectSchema(res.body, schemas.getTermsAndConditions);
    expect(res.data.termsAndConditions.length).toBeGreaterThan(100);
  });

  test('returns the terms and conditions for a template contract', async ({ contractService, uploadedTemplateContract }) => {
    const res = await contractService.getTermsAndConditions(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0]);

    expectSuccess(res);
    expectSchema(res.body, schemas.getTermsAndConditions);
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('rejects a beneficiary that is not on the contract (E0115)', async ({ contractService, uploadedContract }) => {
      const res = await contractService.getTermsAndConditions(uploadedContract.contractNumber, '1999999999');

      expectError(res, 400, errorCodes.INDIVIDUAL_CANNOT_ACT);
    });

    test('rejects a contract the beneficiary already signed (E0115)', async ({ contractService, uploadedTemplateContract }) => {
      const { contractNumber, beneficiaryIds } = uploadedTemplateContract;
      const signed = await contractService.updateStatus(v3Data.buildUpdateStatus(contractNumber, beneficiaryIds[0]));
      expect(signed.status, 'precondition: contract signed').toBe(200);

      const res = await contractService.getTermsAndConditions(contractNumber, beneficiaryIds[0]);

      expectError(res, 400, errorCodes.INDIVIDUAL_CANNOT_ACT);
    });

    // Observed: E0115 for an unknown contract, while the other V3 APIs answer E0005.
    test('rejects an unknown contract number', async ({ contractService }) => {
      const res = await contractService.getTermsAndConditions('unknown_contract_000', '1010056347');

      expectError(res, 400, [errorCodes.INDIVIDUAL_CANNOT_ACT, errorCodes.CONTRACT_NOT_FOUND]);
    });
  });
});
