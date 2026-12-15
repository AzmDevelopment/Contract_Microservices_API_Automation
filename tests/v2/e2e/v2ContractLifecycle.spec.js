const { test, expect } = require('../../../fixtures/v2.fixture');
const v2Data = require('../../../test-data/v2/dataBuilder');
const { expectSuccess, expectError, expectBase64Pdf } = require('../../../core/assertions');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

// Full V2 (With IAM) flow, fully automatable (no manual Nafath step needed in V2):
// Upload template (2 beneficiaries) -> Download unsigned -> Random number -> T&C -> Sign -> T&C blocked
// -> second beneficiary signs.
test.describe.serial('V2 | E2E | Contract signing lifecycle', { tag: '@e2e' }, () => {
  const ctx = {};

  test('1. upload a template contract for two beneficiaries', async ({ contractService }) => {
    const payload = v2Data.buildUploadContractTemplate((p) => p.contractBeneficiaries.push(v2Data.secondBeneficiary()));

    const res = await contractService.uploadContractTemplate(payload);

    expectSuccess(res);
    ctx.contractNumber = payload.contractNumber;
    ctx.beneficiaries = payload.contractBeneficiaries.map((b) => b.beneficiaryIdNumber);
  });

  test('2. download the unsigned contract document', async ({ contractService }) => {
    const res = await contractService.downloadUnSignedDocument(ctx.contractNumber);

    expectSuccess(res);
    expectBase64Pdf(res.data.file, 'unsigned document');
  });

  test('3. first beneficiary gets a random number', async ({ contractService }) => {
    const res = await contractService.getRandomNumber(ctx.contractNumber, ctx.beneficiaries[0]);

    expectSuccess(res);
    expect(res.data.random).toMatch(/^\d{1,3}$/);
  });

  test('4. first beneficiary reads the terms and conditions', async ({ contractService }) => {
    const res = await contractService.getTermsAndConditions(ctx.contractNumber, ctx.beneficiaries[0]);

    expectSuccess(res);
    expect(res.data.termsAndConditions).toBeTruthy();
  });

  test('5. first beneficiary signs the contract', async ({ contractService }) => {
    const res = await contractService.updateStatus(v2Data.buildUpdateStatus(ctx.contractNumber, ctx.beneficiaries[0]));

    expectSuccess(res, { checkBodyHttpCode: false });
    expect(res.data.status).toBe(enums.status.APPROVE);
    expectBase64Pdf(res.data.document, 'signed document');
  });

  test('6. first beneficiary can no longer act on the signed contract', async ({ contractService }) => {
    const res = await contractService.getTermsAndConditions(ctx.contractNumber, ctx.beneficiaries[0]);

    expectError(res, 400, errorCodes.INDIVIDUAL_CANNOT_ACT);
  });

  test('7. second beneficiary can still read T&C and sign', async ({ contractService }) => {
    const terms = await contractService.getTermsAndConditions(ctx.contractNumber, ctx.beneficiaries[1]);
    expectSuccess(terms);

    const res = await contractService.updateStatus(v2Data.buildUpdateStatus(ctx.contractNumber, ctx.beneficiaries[1]));

    expectSuccess(res, { checkBodyHttpCode: false });
    expect(res.data.status).toBe(enums.status.APPROVE);
  });
});
