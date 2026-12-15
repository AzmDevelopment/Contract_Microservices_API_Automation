const { test, expect } = require('../../../fixtures/v2.fixture');
const v2Data = require('../../../test-data/v2/dataBuilder');
const { expectSuccess, expectError, expectBase64Pdf } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v2/schemas');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

// V2 UpdateStatus success responses carry body httpCode 0 (known issue, own test below),
// so success checks use { checkBodyHttpCode: false }.
const OK = { checkBodyHttpCode: false };

test.describe('V2 | Contract | UpdateStatus', () => {
  test.describe('Positive', () => {
    test('approves (signs) a template contract and returns the signed PDF', { tag: '@smoke' }, async ({ contractService, uploadedTemplateContract }) => {
      const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0]);

      const res = await contractService.updateStatus(payload);

      expectSuccess(res, OK);
      expectSchema(res.body, schemas.updateStatus);
      expect(res.data.status).toBe(enums.status.APPROVE);
      expectBase64Pdf(res.data.document, 'signed document');
    });

    test('approves (signs) a non-template contract', async ({ contractService, uploadedContract }) => {
      const payload = v2Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0]);

      const res = await contractService.updateStatus(payload);

      expectSuccess(res, OK);
      expect(res.data.status).toBe(enums.status.APPROVE);
    });

    test('rejects a contract (status 2) and returns no document', async ({ contractService, uploadedTemplateContract }) => {
      const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0], (p) => {
        p.status = enums.status.REJECT;
      });

      const res = await contractService.updateStatus(payload);

      expectSuccess(res, OK);
      expectSchema(res.body, schemas.updateStatus);
      expect(res.data.status).toBe(enums.status.REJECT);
      expect(res.data.document).toBeNull();
    });

    // `signature` is in the Postman body but not in the ISD request table - the API signs without it.
    test('approves without the optional signature field', async ({ contractService, uploadedTemplateContract }) => {
      const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0], (p) => {
        delete p.signature;
      });

      const res = await contractService.updateStatus(payload);

      expectSuccess(res, OK);
      expect(res.data.status).toBe(enums.status.APPROVE);
    });

    test('returns body httpCode 200 on success', async ({ contractService, uploadedTemplateContract }) => {
      test.fail(true, 'Known issue: V2 UpdateStatus returns "httpCode": 0 in the body with HTTP 200');
      const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0]);

      const res = await contractService.updateStatus(payload);

      expectSuccess(res);
    });
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('returns Contract not found (E0005) for an unknown contract number', async ({ contractService }) => {
      const res = await contractService.updateStatus(v2Data.buildUpdateStatus('unknown_contract_000', '1010056347'));

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('returns E0005 for a beneficiary that is not on the contract', async ({ contractService, uploadedTemplateContract }) => {
      const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, '1010056396');

      const res = await contractService.updateStatus(payload);

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('cannot approve a contract after it was rejected (E0085)', async ({ contractService, uploadedTemplateContract }) => {
      const { contractNumber, beneficiaryIds } = uploadedTemplateContract;
      const rejected = await contractService.updateStatus(
        v2Data.buildUpdateStatus(contractNumber, beneficiaryIds[0], (p) => (p.status = enums.status.REJECT))
      );
      expect(rejected.status, 'precondition: contract rejected').toBe(200);

      const res = await contractService.updateStatus(v2Data.buildUpdateStatus(contractNumber, beneficiaryIds[0]));

      expectError(res, 400, errorCodes.STATUS_CANNOT_BE_CHANGED);
    });

    test('rejects a request without document', async ({ contractService, uploadedTemplateContract }) => {
      const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0], (p) => {
        delete p.document;
      });

      const res = await contractService.updateStatus(payload);

      // Observed: errorCode "D-00" "Value cannot be null." (internal message, see README)
      expectError(res, 400, errorCodes.NULL_VALUE);
    });

    test('rejects a document that is not base64', async ({ contractService, uploadedTemplateContract }) => {
      const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0], (p) => {
        p.document = 'not-base64!!';
      });

      const res = await contractService.updateStatus(payload);

      expect(res.status).toBe(400);
    });

    // Swagger enum UpdateContractStatus is 1..4 (ISD documents only 1/2) - values outside are rejected.
    for (const status of [0, enums.status.MAX + 1]) {
      test(`rejects status ${status} outside the 1..4 range (E0203)`, async ({ contractService, uploadedTemplateContract }) => {
        const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0], (p) => {
          p.status = status;
        });

        const res = await contractService.updateStatus(payload);

        expectError(res, 400, errorCodes.STATUS_NOT_FOUND);
      });
    }

    test('rejects signing a contract that the beneficiary already signed', async ({ contractService, uploadedTemplateContract }) => {
      test.fail(true, 'Known issue: V2 lets the same beneficiary sign the same contract again (HTTP 200)');
      const payload = v2Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0]);
      const first = await contractService.updateStatus(payload);
      expect(first.status, 'precondition: first signature').toBe(200);

      const second = await contractService.updateStatus(payload);

      expect(second.status).toBe(400);
    });
  });
});
