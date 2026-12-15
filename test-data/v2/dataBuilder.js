// V2 (With IAM) payload builders, based on the Postman request bodies in ./payloads.
const { loadPayload, uniqueContractNumber } = require('../../core/dataHelper');

const VERSION = 'v2';

/** Second test beneficiary (from the Postman V1 data), with its own signature box - V2 rejects colliding coordinates. */
const SECOND_BENEFICIARY = {
  beneficiaryIdNumber: '1010056396',
  beneficiaryName: 'Moath Credit123 Jawad',
  beneficiaryNameAr: 'معاذ said123444 محمد',
  beneficiaryMobileNumber: '0551382264',
  beneficiaryEmail: '',
  beneficiaryRegionCode: 1,
  responseTimeInMinutes: 2880,
  signatureLang: 'ar',
  signPageCode: 6,
  pageNumberCoordinates: [{ pageNumber: 1, coordinates: '300,50,480,120' }],
};

/**
 * @param {(payload: object) => void} [mutate] optional function to change the payload (for negative tests)
 */
function buildUploadContract(mutate) {
  const payload = loadPayload(VERSION, 'uploadContract.json');
  payload.contractNumber = uniqueContractNumber('auto_v2');
  payload.contractName = `AutomationV2_${payload.contractNumber}`;
  if (mutate) mutate(payload);
  return payload;
}

function buildUploadContractTemplate(mutate) {
  const payload = loadPayload(VERSION, 'uploadContractTemplate.json');
  payload.contractNumber = uniqueContractNumber('auto_v2_tmp');
  payload.contractName = `AutomationV2Tmp_${payload.contractNumber}`;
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

function secondBeneficiary() {
  return JSON.parse(JSON.stringify(SECOND_BENEFICIARY));
}

module.exports = {
  buildUploadContract,
  buildUploadContractTemplate,
  buildUpdateStatus,
  secondBeneficiary,
};
