const { test, expect } = require('../../../fixtures/v3.fixture');
const v3Data = require('../../../test-data/v3/dataBuilder');
const { expectSuccess, expectError, expectBase64Pdf } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v3/schemas');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

// UpdateStatus success responses carry body httpCode 0 (known issue, own test below).
const OK = { checkBodyHttpCode: false };

test.describe('V3 | Contract | UpdateStatus', () => {
  test.describe('Positive', () => {
    test('approves (signs) a template contract and returns the signed PDF', { tag: '@smoke' }, async ({ contractService, uploadedTemplateContract }) => {
      const payload = v3Data.buildUpdateStatus(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0]);

      const res = await contractService.updateStatus(payload);

      expectSuccess(res, OK);
      expectSchema(res.body, schemas.updateStatus);
      expect(res.data.status).toBe(enums.status.APPROVE);
      expectBase64Pdf(res.data.document, 'signed document');
    });

    test('approves (signs) a non-template contract', async ({ contractService, uploadedContract }) => {
      const res = await contractService.updateStatus(v3Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0]));

      expectSuccess(res, OK);
      expect(res.data.status).toBe(enums.status.APPROVE);
    });

    test('rejects a contract (status 2) and returns no document', async ({ contractService, uploadedContract }) => {
      const payload = v3Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0], (p) => {
        p.status = enums.status.REJECT;
      });

      const res = await contractService.updateStatus(payload);

      expectSuccess(res, OK);
      expect(res.data.status).toBe(enums.status.REJECT);
      expect(res.data.document).toBeNull();
    });

    test('approves without the optional signature field', async ({ contractService, uploadedContract }) => {
      const payload = v3Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0], (p) => {
        delete p.signature;
      });

      const res = await contractService.updateStatus(payload);

      expectSuccess(res, OK);
    });

    test('returns body httpCode 200 on success', async ({ contractService, uploadedContract }) => {
      test.fail(true, 'Known issue: UpdateStatus returns "httpCode": 0 in the body with HTTP 200');
      const res = await contractService.updateStatus(v3Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0]));

      expectSuccess(res);
    });
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('returns Contract not found (E0005) for an unknown contract number', async ({ contractService }) => {
      const res = await contractService.updateStatus(v3Data.buildUpdateStatus('unknown_contract_000', '1010056347'));

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('returns E0005 for a beneficiary that is not on the contract', async ({ contractService, uploadedContract }) => {
      const res = await contractService.updateStatus(v3Data.buildUpdateStatus(uploadedContract.contractNumber, '1010056396'));

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('cannot approve a contract after it was rejected (E0085)', async ({ contractService, uploadedContract }) => {
      const { contractNumber, beneficiaryIds } = uploadedContract;
      const rejected = await contractService.updateStatus(
        v3Data.buildUpdateStatus(contractNumber, beneficiaryIds[0], (p) => (p.status = enums.status.REJECT))
      );
      expect(rejected.status, 'precondition: contract rejected').toBe(200);

      const res = await contractService.updateStatus(v3Data.buildUpdateStatus(contractNumber, beneficiaryIds[0]));

      expectError(res, 400, errorCodes.STATUS_CANNOT_BE_CHANGED);
    });

    for (const status of [0, enums.status.MAX + 1]) {
      test(`rejects status ${status} outside the 1..4 range (E0203)`, async ({ contractService, uploadedContract }) => {
        const payload = v3Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0], (p) => {
          p.status = status;
        });

        const res = await contractService.updateStatus(payload);

        expectError(res, 400, errorCodes.STATUS_NOT_FOUND);
      });
    }

    test('rejects a request without document', async ({ contractService, uploadedContract }) => {
      const payload = v3Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0], (p) => {
        delete p.document;
      });

      const res = await contractService.updateStatus(payload);

      expectError(res, 400, errorCodes.NULL_VALUE);
    });

    test('rejects a document that is not base64', async ({ contractService, uploadedContract }) => {
      const payload = v3Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0], (p) => {
        p.document = 'not-base64!!';
      });

      const res = await contractService.updateStatus(payload);

      expect(res.status).toBe(400);
    });

    test('rejects signing a contract that the beneficiary already signed', async ({ contractService, uploadedContract }) => {
      test.fail(true, 'Known issue: the same beneficiary can sign the same contract again (HTTP 200)');
      const payload = v3Data.buildUpdateStatus(uploadedContract.contractNumber, uploadedContract.beneficiaryIds[0]);
      const first = await contractService.updateStatus(payload);
      expect(first.status, 'precondition: first signature').toBe(200);

      const second = await contractService.updateStatus(payload);

      expect(second.status).toBe(400);
    });
  });
});
