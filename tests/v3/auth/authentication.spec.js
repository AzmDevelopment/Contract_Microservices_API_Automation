const { test, expect } = require('../../../fixtures/v3.fixture');
const v3Data = require('../../../test-data/v3/dataBuilder');
const { expectError } = require('../../../core/assertions');
const errorCodes = require('../../../config/errorCodes');

// Header-based authentication (X-Contracts-ClientId / APIKey / Secret) across the V3 APIs.
test.describe('V3 | Authentication headers', { tag: '@negative' }, () => {
  const calls = {
    UploadContract: (svc, headers) => svc.uploadContract(v3Data.buildUploadContract(), { headers }),
    UploadContractTemplate: (svc, headers) => svc.uploadContractTemplate(v3Data.buildUploadContractTemplate(), { headers }),
    DownloadUnSignedDocument: (svc, headers) => svc.downloadUnSignedDocument('unknown_contract_000', { headers }),
    GetTermsAndConditions: (svc, headers) => svc.getTermsAndConditions('unknown_contract_000', '1010056347', { headers }),
    UpdateStatus: (svc, headers) => svc.updateStatus(v3Data.buildUpdateStatus('unknown_contract_000', '1010056347'), { headers }),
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

  // V3 has no GetRandomNumber: the IAM data is supplied in the upload instead.
  test('GetRandomNumber does not exist in V3 (HTTP 404)', async ({ contractService }) => {
    const res = await contractService.get('/api/v3/contract/GetRandomNumber', {
      params: { contractNumber: 'unknown_contract_000', beneficiaryIdNumber: '1010056347' },
    });

    expect(res.status).toBe(404);
  });
});
