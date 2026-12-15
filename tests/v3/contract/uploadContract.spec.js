const { test, expect } = require('../../../fixtures/v3.fixture');
const v3Data = require('../../../test-data/v3/dataBuilder');
const { expectSuccess, expectError, expectResponseTimeBelow } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v3/schemas');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

test.describe('V3 | Contract | UploadContract', () => {
  test.describe('Positive', () => {
    test('uploads a contract with one beneficiary and IAM data', { tag: '@smoke' }, async ({ contractService }) => {
      const payload = v3Data.buildUploadContract();

      const res = await contractService.uploadContract(payload);

      expectSuccess(res);
      expectSchema(res.body, schemas.uploadContract);
      expect(res.data.contractNumber).toBe(payload.contractNumber);
      expect(res.data.contractStatusCode).toBe(enums.contractStatusCode.PENDING);
      expect(Date.parse(res.data.createdOn)).not.toBeNaN();
      expectResponseTimeBelow(res, 15_000);
    });

    test('uploads a contract with two beneficiaries (different signature boxes)', async ({ contractService }) => {
      const payload = v3Data.buildUploadContract((p) => p.contractBeneficiaries.push(v3Data.secondBeneficiary()));

      const res = await contractService.uploadContract(payload);

      expectSuccess(res);
    });

    for (const minutes of [enums.responseTime.MIN, enums.responseTime.MAX]) {
      test(`accepts boundary responseTimeInMinutes = ${minutes}`, async ({ contractService }) => {
        const payload = v3Data.buildUploadContract((p) => (p.contractBeneficiaries[0].responseTimeInMinutes = minutes));

        const res = await contractService.uploadContract(payload);

        expectSuccess(res);
      });
    }

    test('accepts description omitted (ISD: optional)', async ({ contractService }) => {
      test.fail(true, 'Known issue: API returns E0207 when the optional description is omitted');
      const res = await contractService.uploadContract(v3Data.buildUploadContract((p) => delete p.description));

      expectSuccess(res);
    });
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('rejects a duplicate contract number (E0078)', async ({ contractService, uploadedContract }) => {
      const res = await contractService.uploadContract(uploadedContract.payload);

      expectError(res, 400, errorCodes.CONTRACT_NUMBER_EXISTS);
    });

    const invalid = [
      { name: 'missing contractName', code: errorCodes.INVALID_FIELDS, mutate: (p) => delete p.contractName },
      { name: 'missing contractNumber', code: errorCodes.INVALID_FIELDS, mutate: (p) => delete p.contractNumber },
      { name: 'empty beneficiaries list', code: errorCodes.INVALID_FIELDS, mutate: (p) => (p.contractBeneficiaries = []) },
      { name: 'responseTimeInMinutes = 4', code: errorCodes.V2_RESPONSE_TIME_OUT_OF_RANGE, mutate: (p) => (p.contractBeneficiaries[0].responseTimeInMinutes = 4) },
      { name: 'invalid Saudi mobile number', code: errorCodes.INVALID_MOBILE, mutate: (p) => (p.contractBeneficiaries[0].beneficiaryMobileNumber = '123') },
      { name: 'invalid national ID', code: errorCodes.INVALID_NATIONAL_ID, mutate: (p) => (p.contractBeneficiaries[0].beneficiaryIdNumber = '123') },
      { name: 'invalid region code', code: errorCodes.INVALID_REGION, mutate: (p) => (p.contractBeneficiaries[0].beneficiaryRegionCode = 9) },
      { name: 'invalid signatureLang', code: errorCodes.INVALID_LANGUAGE, mutate: (p) => (p.contractBeneficiaries[0].signatureLang = 'fr') },
      {
        name: 'two beneficiaries with the same signature coordinates',
        code: errorCodes.COLLIDING_SIGNATURE_COORDINATES,
        mutate: (p) => {
          const second = v3Data.secondBeneficiary();
          second.pageNumberCoordinates = p.contractBeneficiaries[0].pageNumberCoordinates;
          p.contractBeneficiaries.push(second);
        },
      },
    ];
    for (const c of invalid) {
      test(`rejects ${c.name} (${c.code})`, async ({ contractService }) => {
        const res = await contractService.uploadContract(v3Data.buildUploadContract(c.mutate));

        expectError(res, 400, c.code);
      });
    }

    // Known issues found 2026-12-15 - test.fail() keeps the suite green until the API is fixed.
    const knownIssues = [
      {
        name: 'responseTimeInMinutes above the maximum (10081)',
        reason: 'V3 accepts response times far above 7 days (even 100000)',
        mutate: (p) => (p.contractBeneficiaries[0].responseTimeInMinutes = enums.responseTime.MAX + 1),
      },
      {
        name: 'IAM data whose user_info.id differs from beneficiaryIdNumber',
        reason: 'iamData is not validated - identity of another person is accepted',
        mutate: (p) => (p.contractBeneficiaries[0].iamData.user_info.id = '1999999999'),
      },
      {
        name: 'expired IAM data (exp in the past)',
        reason: 'iamData is not validated - expired IAM token is accepted',
        mutate: (p) => (p.contractBeneficiaries[0].iamData.exp = Math.floor(Date.now() / 1000) - 3600),
      },
      {
        name: 'empty IAM data object',
        reason: 'iamData is not validated - {} is accepted',
        mutate: (p) => (p.contractBeneficiaries[0].iamData = {}),
      },
      {
        name: 'a beneficiary without IAM data (E0346, as UploadContractTemplate does)',
        reason: 'UploadContract accepts beneficiaries without iamData, UploadContractTemplate rejects them with E0346',
        mutate: (p) => delete p.contractBeneficiaries[0].iamData,
      },
    ];
    for (const issue of knownIssues) {
      test(`rejects ${issue.name}`, async ({ contractService }) => {
        test.fail(true, `Known issue: ${issue.reason}`);
        const res = await contractService.uploadContract(v3Data.buildUploadContract(issue.mutate));

        expect(res.status).toBe(400);
        expect(res.body?.succeeded).toBe(false);
      });
    }
  });
});
