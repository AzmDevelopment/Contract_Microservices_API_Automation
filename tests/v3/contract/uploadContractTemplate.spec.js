const { test, expect } = require('../../../fixtures/v3.fixture');
const v3Data = require('../../../test-data/v3/dataBuilder');
const { expectSuccess, expectError } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v3/schemas');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

test.describe('V3 | Contract | UploadContractTemplate', () => {
  test(`uploads a template contract (${v3Data.TEMPLATE_CODE}) with IAM data`, { tag: '@smoke' }, async ({ contractService }) => {
    const payload = v3Data.buildUploadContractTemplate();

    const res = await contractService.uploadContractTemplate(payload);

    expectSuccess(res);
    expectSchema(res.body, schemas.uploadContract);
    expect(res.data.contractNumber).toBe(payload.contractNumber);
    expect(res.data.contractStatusCode).toBe(enums.contractStatusCode.PENDING);
  });

  test('uploads a template contract for two beneficiaries', async ({ contractService }) => {
    const payload = v3Data.buildUploadContractTemplate((p) => p.contractBeneficiaries.push(v3Data.secondBeneficiary()));

    const res = await contractService.uploadContractTemplate(payload);

    expectSuccess(res);
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('rejects a beneficiary without IAM data (E0346)', async ({ contractService }) => {
      const payload = v3Data.buildUploadContractTemplate((p) => delete p.contractBeneficiaries[0].iamData);

      const res = await contractService.uploadContractTemplate(payload);

      expectError(res, 400, errorCodes.IAM_DATA_REQUIRED);
    });

    test('rejects an unknown templateCode (E0075)', async ({ contractService }) => {
      const payload = v3Data.buildUploadContractTemplate((p) => (p.templateCode = 'NOT_A_TEMPLATE_123'));

      const res = await contractService.uploadContractTemplate(payload);

      expectError(res, 400, errorCodes.AZM_TEMPLATE_NOT_EXIST);
    });

    test('rejects a missing templateCode (E0207)', async ({ contractService }) => {
      const payload = v3Data.buildUploadContractTemplate((p) => delete p.templateCode);

      const res = await contractService.uploadContractTemplate(payload);

      expectError(res, 400, errorCodes.INVALID_FIELDS);
    });

    test('rejects templateData = null (E0206)', async ({ contractService }) => {
      const payload = v3Data.buildUploadContractTemplate((p) => (p.templateData = null));

      const res = await contractService.uploadContractTemplate(payload);

      expectError(res, 400, errorCodes.INVALID_TEMPLATE_DATA);
    });

    test('rejects templateData that is not valid JSON with a 400 (E0206)', async ({ contractService }) => {
      test.fail(true, 'Known issue: API returns HTTP 500 E0166 "Transaction failed" instead of a validation error');
      const payload = v3Data.buildUploadContractTemplate((p) => (p.templateData = 'not json'));

      const res = await contractService.uploadContractTemplate(payload);

      expectError(res, 400, errorCodes.INVALID_TEMPLATE_DATA);
    });

    test('rejects a duplicate contract number (E0078)', async ({ contractService, uploadedTemplateContract }) => {
      const res = await contractService.uploadContractTemplate(uploadedTemplateContract.payload);

      expectError(res, 400, errorCodes.CONTRACT_NUMBER_EXISTS);
    });
  });
});
