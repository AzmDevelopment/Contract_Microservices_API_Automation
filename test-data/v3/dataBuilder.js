// V3 (Without IAM, Sanad) payload builders, based on the Postman request bodies in ./payloads.
// V3 is the "without redirection" journey: the client sends each beneficiary's IAM claims (iamData)
// in the upload request, instead of the platform redirecting the beneficiary to IAM/Nafath.
const { loadPayload, uniqueContractNumber } = require('../../core/dataHelper');
const config = require('../../config/env.config');

const VERSION = 'v3';

// The Postman V3 template code (tmp_ms_02) does not exist on UAT (E0075). tmp_ms_01 does.
// Override per environment with <ENV>_V3_TEMPLATE_CODE in .env.
const TEMPLATE_CODE = process.env[`${config.env}_V3_TEMPLATE_CODE`] || 'tmp_ms_01';

/** IAM claims for a beneficiary, valid for one hour from now (structure from Swagger IamDataDto). */
function buildIamData(beneficiary, mutate) {
  const now = Math.floor(Date.now() / 1000);
  const iamData = {
    aud: 'contracts',
    iss: 'automation-iam',
    iat: now,
    nbf: now,
    exp: now + 3600,
    user_info: {
      id: beneficiary.beneficiaryIdNumber,
      id_version: 1,
      'full_name#ar': beneficiary.beneficiaryNameAr,
      'full_name#en': beneficiary.beneficiaryName,
      gender: 'M',
      language: 'A',
      nationality: 113,
      'nationality#en': 'Saudi Arabia',
    },
  };
  if (mutate) mutate(iamData);
  return iamData;
}

function withIamData(payload) {
  for (const b of payload.contractBeneficiaries) b.iamData = buildIamData(b);
  return payload;
}

/** Second test beneficiary with its own signature box (colliding boxes are rejected). */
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
  pageNumberCoordinates: [{ pageNumber: 1, coordinates: '100,50,250,120' }],
};

function secondBeneficiary() {
  const b = JSON.parse(JSON.stringify(SECOND_BENEFICIARY));
  b.iamData = buildIamData(b);
  return b;
}

/**
 * @param {(payload: object) => void} [mutate] optional function to change the payload (for negative tests)
 */
function buildUploadContract(mutate) {
  const payload = withIamData(loadPayload(VERSION, 'uploadContract.json'));
  payload.contractNumber = uniqueContractNumber('auto_v3');
  payload.contractName = `AutomationV3_${payload.contractNumber}`;
  if (mutate) mutate(payload);
  return payload;
}

function buildUploadContractTemplate(mutate) {
  const payload = withIamData(loadPayload(VERSION, 'uploadContractTemplate.json'));
  payload.contractNumber = uniqueContractNumber('auto_v3_tmp');
  payload.contractName = `AutomationV3Tmp_${payload.contractNumber}`;
  payload.templateCode = TEMPLATE_CODE;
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
  TEMPLATE_CODE,
  buildIamData,
  buildUploadContract,
  buildUploadContractTemplate,
  buildUpdateStatus,
  secondBeneficiary,
};
