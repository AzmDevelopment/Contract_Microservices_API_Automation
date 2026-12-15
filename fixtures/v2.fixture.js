// V2 (With IAM) fixtures: V2 service object and ready-made V2 contracts.
const { test: base, expect, uploadedContractFixture } = require('./base.fixture');
const { ContractServiceV2 } = require('../services/v2/ContractServiceV2');
const v2Data = require('../test-data/v2/dataBuilder');

const test = base.extend({
  contractService: async ({ request, config }, use) => {
    await use(new ContractServiceV2(request, config.credentials));
  },

  /** A fresh V2 contract (no template, no document) uploaded before the test. */
  uploadedContract: uploadedContractFixture('uploadContract', () => v2Data.buildUploadContract()),

  /** A fresh V2 template contract (generated PDF) uploaded before the test. */
  uploadedTemplateContract: uploadedContractFixture('uploadContractTemplate', () =>
    v2Data.buildUploadContractTemplate()
  ),
});

module.exports = { test, expect };
