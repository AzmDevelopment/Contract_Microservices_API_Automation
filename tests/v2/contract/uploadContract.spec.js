const { test, expect } = require('../../../fixtures/v2.fixture');
const v2Data = require('../../../test-data/v2/dataBuilder');
const { expectSuccess, expectError, expectResponseTimeBelow } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v2/schemas');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

test.describe('V2 | Contract | UploadContract', () => {
  test.describe('Positive', () => {
    test('uploads a contract with one beneficiary', { tag: '@smoke' }, async ({ contractService }) => {
      const payload = v2Data.buildUploadContract();

      const res = await contractService.uploadContract(payload);

      expectSuccess(res);
      expectSchema(res.body, schemas.uploadContract);
      expect(res.data.contractNumber).toBe(payload.contractNumber);
      expect(res.data.contractStatusCode).toBe(enums.contractStatusCode.PENDING);
      expect(Date.parse(res.data.createdOn)).not.toBeNaN();
      expectResponseTimeBelow(res, 15_000);
    });

    test('uploads a contract with two beneficiaries (different signature boxes)', async ({ contractService }) => {
      const payload = v2Data.buildUploadContract((p) => p.contractBeneficiaries.push(v2Data.secondBeneficiary()));

      const res = await contractService.uploadContract(payload);

      expectSuccess(res);
    });

    test('accepts empty strings for description and beneficiaryEmail', async ({ contractService }) => {
      const payload = v2Data.buildUploadContract((p) => {
        p.description = '';
        p.contractBeneficiaries[0].beneficiaryEmail = '';
      });

      const res = await contractService.uploadContract(payload);

      expectSuccess(res);
    });

    for (const minutes of [enums.responseTime.MIN, enums.responseTime.MAX]) {
      test(`accepts boundary responseTimeInMinutes = ${minutes}`, async ({ contractService }) => {
        const payload = v2Data.buildUploadContract((p) => (p.contractBeneficiaries[0].responseTimeInMinutes = minutes));

        const res = await contractService.uploadContract(payload);

        expectSuccess(res);
      });
    }

    // Known issues found 2026-12-15: marked test.fail() so the suite stays green and turns red once fixed.
    const knownIssues = [
      { name: 'description omitted (ISD: optional)', mutate: (p) => delete p.description },
      { name: 'beneficiaryEmail omitted (ISD: optional)', mutate: (p) => delete p.contractBeneficiaries[0].beneficiaryEmail },
      {
        name: 'pageNumberCoordinates omitted with signPageCode LAST (ISD: only required for SPECIFY)',
        mutate: (p) => delete p.contractBeneficiaries[0].pageNumberCoordinates,
      },
      {
        name: 'signPageCode 8 = SPECIFY (ISD enum value)',
        mutate: (p) => (p.contractBeneficiaries[0].signPageCode = enums.signPage.SPECIFY),
      },
    ];
    for (const issue of knownIssues) {
      test(`accepts ${issue.name}`, async ({ contractService }) => {
        test.fail(true, 'Known issue: API rejects a request the ISD allows');
        const res = await contractService.uploadContract(v2Data.buildUploadContract(issue.mutate));

        expectSuccess(res);
      });
    }
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('rejects a duplicate contract number (E0078)', async ({ contractService, uploadedContract }) => {
      const res = await contractService.uploadContract(uploadedContract.payload);

      expectError(res, 400, errorCodes.CONTRACT_NUMBER_EXISTS);
    });

    const invalid = [
      { name: 'missing contractName', code: errorCodes.INVALID_FIELDS, mutate: (p) => delete p.contractName },
      { name: 'missing contractNumber', code: errorCodes.INVALID_FIELDS, mutate: (p) => delete p.contractNumber },
      { name: 'missing beneficiaryNameAr', code: errorCodes.INVALID_FIELDS, mutate: (p) => delete p.contractBeneficiaries[0].beneficiaryNameAr },
      { name: 'empty beneficiaries list', code: errorCodes.INVALID_FIELDS, mutate: (p) => (p.contractBeneficiaries = []) },
      { name: 'responseTimeInMinutes = 4', code: errorCodes.V2_RESPONSE_TIME_OUT_OF_RANGE, mutate: (p) => (p.contractBeneficiaries[0].responseTimeInMinutes = 4) },
      { name: 'invalid Saudi mobile number', code: errorCodes.INVALID_MOBILE, mutate: (p) => (p.contractBeneficiaries[0].beneficiaryMobileNumber = '123') },
      { name: 'invalid national ID', code: errorCodes.INVALID_NATIONAL_ID, mutate: (p) => (p.contractBeneficiaries[0].beneficiaryIdNumber = '123') },
      { name: 'invalid region code', code: errorCodes.INVALID_REGION, mutate: (p) => (p.contractBeneficiaries[0].beneficiaryRegionCode = 9) },
      { name: 'invalid signatureLang', code: errorCodes.INVALID_LANGUAGE, mutate: (p) => (p.contractBeneficiaries[0].signatureLang = 'fr') },
      { name: 'signPageCode not in enum (3)', code: errorCodes.INVALID_SIGN_PAGE_CODE, mutate: (p) => (p.contractBeneficiaries[0].signPageCode = 3) },
      {
        name: 'two beneficiaries with the same signature coordinates',
        code: errorCodes.COLLIDING_SIGNATURE_COORDINATES,
        mutate: (p) => {
          const second = v2Data.secondBeneficiary();
          second.pageNumberCoordinates = p.contractBeneficiaries[0].pageNumberCoordinates;
          p.contractBeneficiaries.push(second);
        },
      },
    ];
    for (const c of invalid) {
      test(`rejects ${c.name} (${c.code})`, async ({ contractService }) => {
        const res = await contractService.uploadContract(v2Data.buildUploadContract(c.mutate));

        expectError(res, 400, c.code);
      });
    }

    test('rejects responseTimeInMinutes above the maximum (10081)', async ({ contractService }) => {
      test.fail(true, 'Known issue: V2 accepts response times far above 7 days (even 100000); message says max is 5 days');
      const payload = v2Data.buildUploadContract((p) => (p.contractBeneficiaries[0].responseTimeInMinutes = enums.responseTime.MAX + 1));

      const res = await contractService.uploadContract(payload);

      expectError(res, 400, errorCodes.V2_RESPONSE_TIME_OUT_OF_RANGE);
    });
  });
});
