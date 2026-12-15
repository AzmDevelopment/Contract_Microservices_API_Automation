const { test, expect } = require('../../../fixtures/v2.fixture');
const v2Data = require('../../../test-data/v2/dataBuilder');
const { expectError } = require('../../../core/assertions');
const errorCodes = require('../../../config/errorCodes');

// Header-based authentication (X-Contracts-ClientId / APIKey / Secret) across the V2 APIs.
test.describe('V2 | Authentication headers', { tag: '@negative' }, () => {
  const calls = {
    UploadContract: (svc, headers) => svc.uploadContract(v2Data.buildUploadContract(), { headers }),
    UploadContractTemplate: (svc, headers) => svc.uploadContractTemplate(v2Data.buildUploadContractTemplate(), { headers }),
    DownloadUnSignedDocument: (svc, headers) => svc.downloadUnSignedDocument('unknown_contract_000', { headers }),
    GetRandomNumber: (svc, headers) => svc.getRandomNumber('unknown_contract_000', '1010056347', { headers }),
    GetTermsAndConditions: (svc, headers) => svc.getTermsAndConditions('unknown_contract_000', '1010056347', { headers }),
    UpdateStatus: (svc, headers) => svc.updateStatus(v2Data.buildUpdateStatus('unknown_contract_000', '1010056347'), { headers }),
  };

  for (const [name, call] of Object.entries(calls)) {
    test.describe(name, () => {
      test('returns HTTP 401 when no auth headers are sent', async ({ contractService }) => {
        const res = await call(contractService, { 'Content-Type': 'application/json' });

        expect(res.status).toBe(401);
      });

      test('rejects a wrong X-Contracts-APIKey (E0022)', async ({ contractService }) => {
        const res = await call(contractService, contractService.authHeaders({ 'X-Contracts-APIKey': 'wrong-api-key' }));

        expectError(res, 400, errorCodes.COMPANY_NOT_EXIST);
      });

      test('rejects a wrong X-Contracts-ClientId (E0022)', async ({ contractService }) => {
        const res = await call(contractService, contractService.authHeaders({ 'X-Contracts-ClientId': 'wrong-client-id' }));

        expectError(res, 400, errorCodes.COMPANY_NOT_EXIST);
      });

      test('rejects a wrong X-Contracts-Secret (E0208)', async ({ contractService }) => {
        const res = await call(contractService, contractService.authHeaders({ 'X-Contracts-Secret': 'wrong-secret' }));

        expectError(res, 400, errorCodes.INVALID_SIGNATURE);
      });
    });
  }
});
