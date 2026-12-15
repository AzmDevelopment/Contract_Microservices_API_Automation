const { test, expect } = require('../../../fixtures/v1.fixture');
const dataFactory = require('../../../test-data/v1/dataBuilder');
const { expectSuccess, expectError, expectBase64Pdf, skipIfNafathUnavailable } = require('../../../core/assertions');
const errorCodes = require('../../../config/errorCodes');

// End-to-end V1 flow, as it is run manually in Postman:
// Upload template contract -> Download Sanad -> Download unsigned document -> Get random number (Nafath)
// -> [beneficiary approves in Nafath app - manual] -> Get T&C -> Update status (sign).
test.describe.serial('V1 | E2E | Contract with Sanad lifecycle', { tag: '@e2e' }, () => {
  /** @type {{ contractNumber: string, beneficiaryId: string }} */
  const ctx = {};

  test('1. upload template contract with sanad', async ({ contractService }) => {
    const payload = dataFactory.buildUploadContractTemplateWithSanad();
    const res = await contractService.uploadContractTemplateWithSanad(payload);

    expectSuccess(res);
    ctx.contractNumber = payload.contractNumber;
    ctx.beneficiaryId = payload.contractBeneficiaries[0].beneficiaryIdNumber;
  });

  test('2. download sanad for the beneficiary', async ({ sanadService }) => {
    const res = await sanadService.downloadSanad(ctx.contractNumber, ctx.beneficiaryId);

    expectSuccess(res);
    expect(res.data.sanadGroup.status).toBe('Pending');
  });

  test('3. download the unsigned contract document', async ({ contractService }) => {
    const res = await contractService.downloadUnSignedDocument(ctx.contractNumber);

    expectSuccess(res);
    expectBase64Pdf(res.data.file, 'unsigned document');
  });

  test('4. signing is blocked before the beneficiary authenticates with Nafath', async ({ contractService }) => {
    const res = await contractService.updateStatus(dataFactory.buildUpdateStatus(ctx.contractNumber, ctx.beneficiaryId));

    expectError(res, 400, [errorCodes.UNAUTHORIZED, errorCodes.NAFITH_UNAVAILABLE]);
  });

  test('5. request Nafath random number', async ({ contractService }) => {
    const res = await contractService.getRandomNumber(ctx.contractNumber, ctx.beneficiaryId);

    skipIfNafathUnavailable(res);
    expectSuccess(res);
    expect(res.data.transactionId).toBeTruthy();
  });
});
