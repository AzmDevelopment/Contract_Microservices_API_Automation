// Business error codes returned in `messages[].errorCode`, shared by all versions.
// Values verified against the live UAT API on 2026-12-15 (some differ from the ISD v1.2 PDF - see README).
module.exports = {
  CONTRACT_NOT_FOUND: 'E0005',
  COMPANY_NOT_EXIST: 'E0022', // wrong ClientId or APIKey
  INVALID_MOBILE: 'E0049',
  NAFITH_UNAVAILABLE: 'E0071', // "Unable to access the Nafith service" - external dependency down / no session yet
  AZM_TEMPLATE_NOT_EXIST: 'E0075', // unknown templateCode
  CONTRACT_NUMBER_EXISTS: 'E0078', // duplicate contractNumber
  STATUS_CANNOT_BE_CHANGED: 'E0085', // V2 UpdateStatus after the contract was rejected
  RESPONSE_TIME_OUT_OF_RANGE: 'E0112', // responseTimeInMinutes outside 5..10080
  INDIVIDUAL_CANNOT_ACT: 'E0115', // V2: beneficiary not on contract / contract already signed
  TRANSACTION_FAILED: 'E0166',
  INVALID_TEMPLATE_DATA: 'E0206', // V2 templateData null / invalid
  INVALID_FIELDS: 'E0207', // missing/invalid required field
  INVALID_SIGNATURE: 'E0208', // wrong Secret key
  INVALID_CITY: 'E0237', // V1 city_of_issuance not in enum
  INVALID_DURATION: 'E0242', // V1 max_approve_duration outside 5..10080
  UNAUTHORIZED: 'UNAUTHORIZED', // V1: beneficiary has not approved Nafath (SSO) yet
  BENEFICIARIES_REQUIRED: 'contractBeneficiaries',

  // V2 (With IAM) upload validation
  V2_RESPONSE_TIME_OUT_OF_RANGE: 'E0104', // "Response Time must be between 5 minutes and 5 days"
  INVALID_NATIONAL_ID: 'E0247',
  INVALID_REGION: 'E0257',
  INVALID_LANGUAGE: 'E00310', // signatureLang not "ar"/"en"
  COLLIDING_SIGNATURE_COORDINATES: 'E00330',
  INVALID_SIGN_PAGE_CODE: 'SignPageCode',
  PAGE_COORDINATES_REQUIRED: 'PageNumberCoordinatesList',
  NULL_VALUE: 'D-00', // V2/V3 UpdateStatus without document: "Value cannot be null."
  STATUS_NOT_FOUND: 'E0203', // UpdateStatus status outside 1..4

  // V3 (Without IAM, Sanad)
  IAM_DATA_REQUIRED: 'E0346', // UploadContractTemplate without iamData per beneficiary
};
