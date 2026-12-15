// V1 (With Sanad) fixtures: V1 service objects and ready-made V1 contracts.
const { test: base, expect, uploadedContractFixture } = require('./base.fixture');
const { ContractServiceV1 } = require('../services/v1/ContractServiceV1');
const { SanadServiceV1 } = require('../services/v1/SanadServiceV1');
const v1Data = require('../test-data/v1/dataBuilder');

const test = base.extend({
  contractService: async ({ request, config }, use) => {
    await use(new ContractServiceV1(request, config.credentials));
  },

  sanadService: async ({ request, config }, use) => {
    await use(new SanadServiceV1(request, config.credentials));
  },

  /** A fresh V1 contract (with Sanad) uploaded before the test. */
  uploadedContract: uploadedContractFixture('uploadContractWithSanad', () =>
    v1Data.buildUploadContractWithSanad()
  ),

  /** A fresh V1 template contract (with Sanad) uploaded before the test. */
  uploadedTemplateContract: uploadedContractFixture('uploadContractTemplateWithSanad', () =>
    v1Data.buildUploadContractTemplateWithSanad()
  ),
});

module.exports = { test, expect };
