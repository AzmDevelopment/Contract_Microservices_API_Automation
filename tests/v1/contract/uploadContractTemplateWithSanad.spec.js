const { test, expect } = require('../../../fixtures/v1.fixture');
const dataFactory = require('../../../test-data/v1/dataBuilder');
const { expectSuccess, expectError } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v1/schemas');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

test.describe('V1 | Contract | UploadContractTemplateWithSanad', () => {
  test('uploads a template contract with sanad', { tag: '@smoke' }, async ({ contractService }) => {
    const payload = dataFactory.buildUploadContractTemplateWithSanad();

    const res = await contractService.uploadContractTemplateWithSanad(payload);

    expectSuccess(res);
    expectSchema(res.body, schemas.uploadContract);
    expect(res.data.contractNumber).toBe(payload.contractNumber);
    expect(res.data.contractStatusCode).toBe(enums.contractStatusCode.PENDING);
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('rejects an unknown templateCode (E0075)', async ({ contractService }) => {
      const payload = dataFactory.buildUploadContractTemplateWithSanad((p) => (p.templateCode = 'NOT_A_TEMPLATE_123'));

      const res = await contractService.uploadContractTemplateWithSanad(payload);

      expectError(res, 400, errorCodes.AZM_TEMPLATE_NOT_EXIST);
    });

    test('rejects a duplicate contract number (E0078)', async ({ contractService, uploadedTemplateContract }) => {
      const res = await contractService.uploadContractTemplateWithSanad(uploadedTemplateContract.payload);

      expectError(res, 400, errorCodes.CONTRACT_NUMBER_EXISTS);
    });

    test('rejects a missing contractName (E0207)', async ({ contractService }) => {
      const payload = dataFactory.buildUploadContractTemplateWithSanad((p) => delete p.contractName);

      const res = await contractService.uploadContractTemplateWithSanad(payload);

      expectError(res, 400, errorCodes.INVALID_FIELDS);
    });
  });
});
