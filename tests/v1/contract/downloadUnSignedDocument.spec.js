const { test, expect } = require('../../../fixtures/v1.fixture');
const { expectSuccess, expectError, expectBase64Pdf } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v1/schemas');
const errorCodes = require('../../../config/errorCodes');

test.describe('V1 | Contract | DownloadUnSignedDocument', () => {
  test('downloads the unsigned PDF of a template contract', { tag: '@smoke' }, async ({ contractService, uploadedTemplateContract }) => {
    const res = await contractService.downloadUnSignedDocument(uploadedTemplateContract.contractNumber);

    expectSuccess(res);
    expectSchema(res.body, schemas.downloadUnSignedDocument);
    expectBase64Pdf(res.data.file, 'data.file');
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('returns Contract not found (E0005) for an unknown contract number', async ({ contractService }) => {
      const res = await contractService.downloadUnSignedDocument('unknown_contract_000');

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    // Observed behaviour: a contract uploaded via UploadContractWithSanad (no template, no document)
    // has no unsigned document, so the API answers E0005.
    test('returns E0005 for a non-template contract that has no document', async ({ contractService, uploadedContract }) => {
      const res = await contractService.downloadUnSignedDocument(uploadedContract.contractNumber);

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('returns HTTP 400 when contractNumber is missing', async ({ contractService }) => {
      const res = await contractService.downloadUnSignedDocument(undefined);

      expect(res.status).toBe(400);
    });
  });
});
