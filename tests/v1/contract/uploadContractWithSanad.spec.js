const { test, expect } = require('../../../fixtures/v1.fixture');
const dataFactory = require('../../../test-data/v1/dataBuilder');
const { expectSuccess, expectError, expectResponseTimeBelow } = require('../../../core/assertions');
const { expectSchema } = require('../../../core/schemaValidator');
const schemas = require('../../../test-data/v1/schemas');
const errorCodes = require('../../../config/errorCodes');
const enums = require('../../../config/enums');

test.describe('V1 | Contract | UploadContractWithSanad', () => {
  test.describe('Positive', () => {
    test('uploads a contract with two beneficiaries and multiple/single sanads', { tag: '@smoke' }, async ({ contractService }) => {
      const payload = dataFactory.buildUploadContractWithSanad();

      const res = await contractService.uploadContractWithSanad(payload);

      expectSuccess(res);
      expectSchema(res.body, schemas.uploadContract);
      expect(res.data.contractNumber).toBe(payload.contractNumber);
      expect(res.data.contractStatusCode).toBe(enums.contractStatusCode.PENDING);
      expect(Date.parse(res.data.createdOn)).not.toBeNaN();
      expectResponseTimeBelow(res, 15_000);
    });

    test('uploads a contract with a single beneficiary', async ({ contractService }) => {
      const payload = dataFactory.buildUploadContractWithSanad((p) => {
        p.contractBeneficiaries = [p.contractBeneficiaries[0]];
      });

      const res = await contractService.uploadContractWithSanad(payload);

      expectSuccess(res);
      expect(res.data.contractNumber).toBe(payload.contractNumber);
    });

    // Fields marked Optional (O) in ISD v1.2. `knownIssue` = the API currently rejects the request
    // with E0207 when the field is omitted (found 2026-12-15). Those tests are marked test.fail(),
    // so the suite stays green and the test turns red the day the API is fixed - then remove the flag.
    const optionalFields = [
      { name: 'description', omit: (p) => delete p.description, knownIssue: true },
      { name: 'beneficiaryEmail', omit: (p) => p.contractBeneficiaries.forEach((b) => delete b.beneficiaryEmail), knownIssue: true },
      { name: 'sanadGroupRequest.country_of_payment', omit: (p) => p.contractBeneficiaries.forEach((b) => delete b.sanadGroupRequest.country_of_payment), knownIssue: true },
      { name: 'sanadGroupRequest.city_of_payment', omit: (p) => p.contractBeneficiaries.forEach((b) => delete b.sanadGroupRequest.city_of_payment), knownIssue: true },
      { name: 'sanadGroupRequest.reference_id', omit: (p) => p.contractBeneficiaries.forEach((b) => delete b.sanadGroupRequest.reference_id) },
      { name: 'sanad[].reference_id', omit: (p) => p.contractBeneficiaries.forEach((b) => b.sanadGroupRequest.sanad.forEach((s) => delete s.reference_id)) },
    ];

    for (const field of optionalFields) {
      test(`accepts the optional field "${field.name}" being omitted`, async ({ contractService }) => {
        test.fail(!!field.knownIssue, 'Known issue: ISD says optional, API returns E0207 when the field is omitted');
        const payload = dataFactory.buildUploadContractWithSanad(field.omit);

        const res = await contractService.uploadContractWithSanad(payload);

        expectSuccess(res);
      });
    }

    test('accepts empty strings for description and beneficiaryEmail', async ({ contractService }) => {
      const payload = dataFactory.buildUploadContractWithSanad((p) => {
        p.description = '';
        p.contractBeneficiaries.forEach((b) => (b.beneficiaryEmail = ''));
      });

      const res = await contractService.uploadContractWithSanad(payload);

      expectSuccess(res);
    });

    for (const minutes of [enums.responseTime.MIN, enums.responseTime.MAX]) {
      test(`accepts boundary responseTimeInMinutes / max_approve_duration = ${minutes}`, async ({ contractService }) => {
        const payload = dataFactory.buildUploadContractWithSanad((p) => {
          for (const b of p.contractBeneficiaries) {
            b.responseTimeInMinutes = minutes;
            b.sanadGroupRequest.max_approve_duration = minutes;
          }
        });

        const res = await contractService.uploadContractWithSanad(payload);

        expectSuccess(res);
      });
    }
  });

  test.describe('Negative', { tag: '@negative' }, () => {
    test('rejects a duplicate contract number (E0078)', async ({ contractService, uploadedContract }) => {
      const res = await contractService.uploadContractWithSanad(uploadedContract.payload);

      expectError(res, 400, errorCodes.CONTRACT_NUMBER_EXISTS);
    });

    for (const field of ['contractName', 'contractNumber']) {
      test(`rejects a missing required field "${field}" (E0207)`, async ({ contractService }) => {
        const payload = dataFactory.buildUploadContractWithSanad((p) => delete p[field]);

        const res = await contractService.uploadContractWithSanad(payload);

        expectError(res, 400, errorCodes.INVALID_FIELDS);
      });
    }

    test('rejects an empty beneficiaries list', async ({ contractService }) => {
      const payload = dataFactory.buildUploadContractWithSanad((p) => (p.contractBeneficiaries = []));

      const res = await contractService.uploadContractWithSanad(payload);

      expectError(res, 400, errorCodes.BENEFICIARIES_REQUIRED);
    });

    test('rejects an invalid city of issuance (E0237)', async ({ contractService }) => {
      const payload = dataFactory.buildUploadContractWithSanad((p) => {
        p.contractBeneficiaries[0].sanadGroupRequest.city_of_issuance = '9999';
      });

      const res = await contractService.uploadContractWithSanad(payload);

      expectError(res, 400, errorCodes.INVALID_CITY);
    });

    for (const minutes of [enums.responseTime.MIN - 1, enums.responseTime.MAX + 1]) {
      test(`rejects responseTimeInMinutes = ${minutes} (E0112)`, async ({ contractService }) => {
        const payload = dataFactory.buildUploadContractWithSanad((p) => {
          p.contractBeneficiaries[0].responseTimeInMinutes = minutes;
        });

        const res = await contractService.uploadContractWithSanad(payload);

        expectError(res, 400, errorCodes.RESPONSE_TIME_OUT_OF_RANGE);
      });

      test(`rejects sanad max_approve_duration = ${minutes} (E0242)`, async ({ contractService }) => {
        const payload = dataFactory.buildUploadContractWithSanad((p) => {
          p.contractBeneficiaries[0].sanadGroupRequest.max_approve_duration = minutes;
        });

        const res = await contractService.uploadContractWithSanad(payload);

        expectError(res, 400, errorCodes.INVALID_DURATION);
      });
    }

    test('rejects an invalid Saudi mobile number (E0049)', async ({ contractService }) => {
      const payload = dataFactory.buildUploadContractWithSanad((p) => {
        p.contractBeneficiaries[0].beneficiaryMobileNumber = '123';
      });

      const res = await contractService.uploadContractWithSanad(payload);

      expectError(res, 400, errorCodes.INVALID_MOBILE);
    });
  });
});
