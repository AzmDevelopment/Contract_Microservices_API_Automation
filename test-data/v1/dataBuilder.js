// V1 (With Sanad) payload builders, based on the Postman request bodies in ./payloads.
// Every contract gets a unique contract number so tests can run repeatedly.
const { loadPayload, uniqueContractNumber } = require('../../core/dataHelper');

const VERSION = 'v1';

/**
 * @param {(payload: object) => void} [mutate] optional function to change the payload (for negative tests)
 */
function buildUploadContractWithSanad(mutate) {
  const payload = loadPayload(VERSION, 'uploadContractWithSanad.json');
  payload.contractNumber = uniqueContractNumber('auto_v1');
  payload.contractName = `Automation_${payload.contractNumber}`;
  if (mutate) mutate(payload);
  return payload;
}

function buildUploadContractTemplateWithSanad(mutate) {
  const payload = loadPayload(VERSION, 'uploadContractTemplateWithSanad.json');
  payload.contractNumber = uniqueContractNumber('auto_v1_tmp');
  payload.contractName = `AutomationTmp_${payload.contractNumber}`;
  if (mutate) mutate(payload);
  return payload;
}

function buildUpdateStatus(contractNumber, beneficiaryIdNumber, mutate) {
  const payload = loadPayload(VERSION, 'updateStatus.json');
  payload.contractNumber = contractNumber;
  payload.beneficiaryIdNumber = beneficiaryIdNumber;
  if (mutate) mutate(payload);
  return payload;
}

module.exports = {
  uniqueContractNumber,
  buildUploadContractWithSanad,
  buildUploadContractTemplateWithSanad,
  buildUpdateStatus,
};
