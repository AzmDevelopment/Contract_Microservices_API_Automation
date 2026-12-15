const { test, expect } = require('../../../fixtures/v1.fixture');
const { expectSuccess, expectError, expectBase64 } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v1/schemas');
const errorCodes = require('../../../config/errorCodes');

test.describe('V1 | Sanad | DownloadSanad', () => {
  test('downloads the sanad group of the first beneficiary (multiple sanads)', { tag: '@smoke' }, async ({ sanadService, uploadedContract }) => {
    const beneficiary = uploadedContract.payload.contractBeneficiaries[0];

    const res = await sanadService.downloadSanad(uploadedContract.contractNumber, beneficiary.beneficiaryIdNumber);

    expectSuccess(res);
    expectSchema(res.body, schemas.downloadSanad);
    expectBase64(res.data.sanadData, 'sanadData');
    expect(res.data.uuid).toBe(res.data.sanadGroup.id);
    expect(res.data.sanadGroup.status).toBe('Pending');
    expect(res.data.sanadGroup.reference_id).toBe(beneficiary.sanadGroupRequest.reference_id);

    // Sanads returned must match what was uploaded.
    const expected = beneficiary.sanadGroupRequest.sanad.map((s) => Number(s.total_value)).sort();
    const actual = res.data.sanadGroup.sanad.map((s) => s.total_value).sort();
    expect(actual).toEqual(expected);
    for (const s of res.data.sanadGroup.sanad) {
      expect(s.status).toBe('Pending');
      expect(s.due_type).toBe('upon request');
    }
  });

  test('downloads the sanad group of the second beneficiary (single sanad)', async ({ sanadService, uploadedContract }) => {
    const beneficiary = uploadedContract.payload.contractBeneficiaries[1];

    const res = await sanadService.downloadSanad(uploadedContract.contractNumber, beneficiary.beneficiaryIdNumber);

    expectSuccess(res);
    expectSchema(res.body, schemas.downloadSanad);
    expect(res.data.sanadGroup.sanad).toHaveLength(beneficiary.sanadGroupRequest.sanad.length);
  });

  test('downloads the sanad of a template contract', async ({ sanadService, uploadedTemplateContract }) => {
    const res = await sanadService.downloadSanad(uploadedTemplateContract.contractNumber, uploadedTemplateContract.beneficiaryIds[0]);

    expectSuccess(res);
    expectSchema(res.body, schemas.downloadSanad);
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('returns Contract not found (E0005) for an unknown contract number', async ({ sanadService }) => {
      const res = await sanadService.downloadSanad('unknown_contract_000', '1010056347');

      expectError(res, 400, errorCodes.CONTRACT_NOT_FOUND);
    });

    test('returns an error for a beneficiary that is not on the contract', async ({ sanadService, uploadedContract }) => {
      const res = await sanadService.downloadSanad(uploadedContract.contractNumber, '1999999999');

      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.body?.succeeded ?? false).toBe(false);
    });

    test('returns HTTP 400 when the query parameters are missing', async ({ sanadService }) => {
      const res = await sanadService.downloadSanad(undefined, undefined);

      expect(res.status).toBe(400);
    });
  });
});
