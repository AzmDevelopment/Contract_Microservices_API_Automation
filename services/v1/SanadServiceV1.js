// Sanad microservice (V1): promissory note endpoints.
const { BaseService } = require('../../core/BaseService');
const endpoints = require('./endpoints');

class SanadServiceV1 extends BaseService {
  async downloadSanad(contractNumber, beneficiaryIdNumber, { headers } = {}) {
    return this.get(endpoints.sanad.downloadSanad, {
      params: { contractNumber, beneficiaryIdNumber },
      headers,
    });
  }
}

module.exports = { SanadServiceV1 };
