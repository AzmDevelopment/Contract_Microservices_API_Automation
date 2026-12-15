// V3 (Without IAM, Sanad) fixtures: V3 service object and ready-made V3 contracts (with IAM data).
const { test: base, expect, uploadedContractFixture } = require('./base.fixture');
const { ContractServiceV3 } = require('../services/v3/ContractServiceV3');
const v3Data = require('../test-data/v3/dataBuilder');

const test = base.extend({
  contractService: async ({ request, config }, use) => {
    await use(new ContractServiceV3(request, config.credentials));
  },

  /** A fresh V3 contract (no template) with IAM data, uploaded before the test. */
  uploadedContract: uploadedContractFixture('uploadContract', () => v3Data.buildUploadContract()),

  /** A fresh V3 template contract (generated PDF) with IAM data, uploaded before the test. */
  uploadedTemplateContract: uploadedContractFixture('uploadContractTemplate', () =>
    v3Data.buildUploadContractTemplate()
  ),
});

module.exports = { test, expect };
