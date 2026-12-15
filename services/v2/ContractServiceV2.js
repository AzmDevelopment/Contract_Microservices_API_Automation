// V2 (With IAM) - Contract microservice: one method per endpoint.
const { BaseService } = require('../../core/BaseService');
const endpoints = require('./endpoints');

class ContractServiceV2 extends BaseService {
  async uploadContract(payload, { headers } = {}) {
    return this.post(endpoints.contract.uploadContract, { data: payload, headers });
  }

  async uploadContractTemplate(payload, { headers } = {}) {
    return this.post(endpoints.contract.uploadContractTemplate, { data: payload, headers });
  }

  async downloadUnSignedDocument(contractNumber, { headers } = {}) {
    return this.get(endpoints.contract.downloadUnSignedDocument, { params: { contractNumber }, headers });
  }

  async getRandomNumber(contractNumber, beneficiaryIdNumber, { headers } = {}) {
    return this.get(endpoints.contract.getRandomNumber, {
      params: { contractNumber, beneficiaryIdNumber },
      headers,
    });
  }

  async getTermsAndConditions(contractNumber, beneficiaryIdNumber, { headers } = {}) {
    return this.get(endpoints.contract.getTermsAndConditions, {
      params: { contractNumber, beneficiaryIdNumber },
      headers,
    });
  }

  async updateStatus(payload, { headers } = {}) {
    return this.post(endpoints.contract.updateStatus, { data: payload, headers });
  }
}

module.exports = { ContractServiceV2 };
