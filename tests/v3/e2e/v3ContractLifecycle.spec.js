const { test, expect } = require('../../../fixtures/v3.fixture');
const v3Data = require('../../../test-data/v3/dataBuilder');
const { expectSuccess, expectError, expectBase64Pdf } = require('../../../core/assertions');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

// Full V3 (Without IAM, Sanad) flow - the client passes each beneficiary's IAM data at upload,
// so there is no random-number step:
// Upload template (2 beneficiaries + IAM data) -> Download unsigned -> T&C -> Sign -> T&C blocked
// -> second beneficiary signs.
test.describe.serial('V3 | E2E | Contract signing lifecycle', { tag: '@e2e' }, () => {
  const ctx = {};

  test('1. upload a template contract for two beneficiaries with IAM data', async ({ contractService }) => {
    const payload = v3Data.buildUploadContractTemplate((p) => p.contractBeneficiaries.push(v3Data.secondBeneficiary()));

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

  test('3. first beneficiary reads the terms and conditions', async ({ contractService }) => {
    const res = await contractService.getTermsAndConditions(ctx.contractNumber, ctx.beneficiaries[0]);

    expectSuccess(res);
    expect(res.data.termsAndConditions).toBeTruthy();
  });

  test('4. first beneficiary signs the contract', async ({ contractService }) => {
    const res = await contractService.updateStatus(v3Data.buildUpdateStatus(ctx.contractNumber, ctx.beneficiaries[0]));

    expectSuccess(res, { checkBodyHttpCode: false });
    expect(res.data.status).toBe(enums.status.APPROVE);
    expectBase64Pdf(res.data.document, 'signed document');
  });

  test('5. first beneficiary can no longer act on the signed contract', async ({ contractService }) => {
    const res = await contractService.getTermsAndConditions(ctx.contractNumber, ctx.beneficiaries[0]);

    expectError(res, 400, errorCodes.INDIVIDUAL_CANNOT_ACT);
  });

  test('6. second beneficiary can still read T&C and sign', async ({ contractService }) => {
    const terms = await contractService.getTermsAndConditions(ctx.contractNumber, ctx.beneficiaries[1]);
    expectSuccess(terms);

    const res = await contractService.updateStatus(v3Data.buildUpdateStatus(ctx.contractNumber, ctx.beneficiaries[1]));

    expectSuccess(res, { checkBodyHttpCode: false });
    expect(res.data.status).toBe(enums.status.APPROVE);
  });
});
