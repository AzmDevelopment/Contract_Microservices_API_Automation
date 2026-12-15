const { test, expect } = require('../../../fixtures/v1.fixture');
const { expectSuccess, expectError } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v1/schemas');
const errorCodes = require('../../../config/errorCodes');

test.describe('V1 | Contract | GetTermsAndConditions', () => {
  // Needs a contract whose beneficiary approved the Nafath request on their phone (manual step).
  // Set <ENV>_NAFATH_APPROVED_CONTRACT in .env to enable it.
  test('returns the terms and conditions after Nafath approval', { tag: ['@smoke', '@nafath'] }, async ({ contractService, config }) => {
    test.skip(!config.nafathApprovedContract, 'Set NAFATH_APPROVED_CONTRACT in .env (needs manual Nafath approval)');

    const res = await contractService.getTermsAndConditions(config.nafathApprovedContract, config.nafathApprovedBeneficiary);

    expectSuccess(res);
    expectSchema(res.body, schemas.getTermsAndConditions);
    expect(res.data).toBeTruthy();
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('rejects a beneficiary that has not authenticated with Nafath', async ({ contractService, uploadedContract }) => {
      const res = await contractService.getTermsAndConditions(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0]);

      // E0071 when no Nafath session exists yet, UNAUTHORIZED once a random number was requested but not approved.
      expectError(res, 400, [errorCodes.NAFITH_UNAVAILABLE, errorCodes.UNAUTHORIZED]);
    });

    test('returns Contract not found (E0005) for an unknown contract number', async ({ contractService }) => {
      const res = await contractService.getTermsAndConditions('unknown_contract_000', '1010056347');

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });
  });
});
