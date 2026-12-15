const { test, expect } = require('../../../fixtures/v1.fixture');
const dataFactory = require('../../../test-data/v1/dataBuilder');
const { expectError } = require('../../../core/assertions');
const errorCodes = require('../../../config/errorCodes');

// Header-based authentication (X-Contracts-ClientId / APIKey / Secret) across the V1 APIs.
test.describe('V1 | Authentication headers', { tag: '@negative' }, () => {
  const calls = {
    UploadContractWithSanad: (svc, headers) =>
      svc.contract.uploadContractWithSanad(dataFactory.buildUploadContractWithSanad(), { headers }),
    UploadContractTemplateWithSanad: (svc, headers) =>
      svc.contract.uploadContractTemplateWithSanad(dataFactory.buildUploadContractTemplateWithSanad(), { headers }),
    DownloadSanad: (svc, headers) => svc.sanad.downloadSanad('unknown_contract_000', '1010056347', { headers }),
    DownloadUnSignedDocument: (svc, headers) => svc.contract.downloadUnSignedDocument('unknown_contract_000', { headers }),
    GetRandomNumber: (svc, headers) => svc.contract.getRandomNumber('unknown_contract_000', '1010056347', { headers }),
    GetTermsAndConditions: (svc, headers) => svc.contract.getTermsAndConditions('unknown_contract_000', '1010056347', { headers }),
    UpdateStatus: (svc, headers) =>
      svc.contract.updateStatus(dataFactory.buildUpdateStatus('unknown_contract_000', '1010056347'), { headers }),
  };

  for (const [name, call] of Object.entries(calls)) {
    test.describe(name, () => {
      test('returns HTTP 401 when no auth headers are sent', async ({ contractService, sanadService }) => {
        const res = await call({ contract: contractService, sanad: sanadService }, { 'Content-Type': 'application/json' });

        expect(res.status).toBe(401);
      });

      test('rejects a wrong X-Contracts-APIKey (E0022)', async ({ contractService, sanadService }) => {
        const headers = contractService.authHeaders({ 'X-Contracts-APIKey': 'wrong-api-key' });

        const res = await call({ contract: contractService, sanad: sanadService }, headers);

        expectError(res, 400, errorCodes.COMPANY_NOT_EXIST);
      });

      test('rejects a wrong X-Contracts-ClientId (E0022)', async ({ contractService, sanadService }) => {
        const headers = contractService.authHeaders({ 'X-Contracts-ClientId': 'wrong-client-id' });

        const res = await call({ contract: contractService, sanad: sanadService }, headers);

        expectError(res, 400, errorCodes.COMPANY_NOT_EXIST);
      });

      test('rejects a wrong X-Contracts-Secret (E0208)', async ({ contractService, sanadService }) => {
        const headers = contractService.authHeaders({ 'X-Contracts-Secret': 'wrong-secret' });

        const res = await call({ contract: contractService, sanad: sanadService }, headers);

        expectError(res, 400, errorCodes.INVALID_SIGNATURE);
      });
    });
  }
});
