const { test } = require('../../../fixtures/v1.fixture');
const dataFactory = require('../../../test-data/v1/dataBuilder');
const { expectSuccess, expectError, expectBase64Pdf } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v1/schemas');
const errorCodes = require('../../../config/errorCodes');

test.describe('V1 | Contract | UpdateStatus', () => {
  // Signing needs a beneficiary that approved Nafath (manual step). Set <ENV>_NAFATH_APPROVED_CONTRACT in .env.
  test('signs (approves) the document after Nafath approval', { tag: ['@smoke', '@nafath'] }, async ({ contractService, config }) => {
    test.skip(!config.nafathApprovedContract, 'Set NAFATH_APPROVED_CONTRACT in .env (needs manual Nafath approval)');
    const payload = dataFactory.buildUpdateStatus(config.nafathApprovedContract, config.nafathApprovedBeneficiary);

    const res = await contractService.updateStatus(payload);

    expectSuccess(res);
    expectSchema(res.body, schemas.updateStatus);
    const data = Array.isArray(res.data) ? res.data[0] : res.data;
    if (data?.document) expectBase64Pdf(data.document, 'signed document');
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('rejects signing when the beneficiary has not authenticated with Nafath', async ({ contractService, uploadedTemplateContract }) => {
      const payload = dataFactory.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0]);

      const res = await contractService.updateStatus(payload);

      expectError(res, 400, [errorCodes.UNAUTHORIZED, errorCodes.NAFITH_UNAVAILABLE]);
    });

    test('returns Contract not found (E0005) for an unknown contract number', async ({ contractService }) => {
      const payload = dataFactory.buildUpdateStatus('unknown_contract_000', '1010056347');

      const res = await contractService.updateStatus(payload);

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });
  });
});
