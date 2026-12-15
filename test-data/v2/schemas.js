// JSON schemas for V2 (With IAM) responses, built from responses captured from the live UAT API.
const { withData, uploadContract, downloadUnSignedDocument } = require('../common/envelope.schema');

// V2 GetRandomNumber answers synchronously with the number to choose in the Nafath app.
const getRandomNumber = withData({
  type: 'object',
  required: ['transactionId', 'random'],
  properties: {
    transactionId: { type: 'string', pattern: '^[0-9a-fA-F-]{36}$' },
    random: { type: 'string', pattern: '^\\d{1,3}$' },
  },
});

const getTermsAndConditions = withData({
  type: 'object',
  required: ['termsAndConditions'],
  properties: {
    termsAndConditions: { type: 'string', minLength: 1 },
    sirarTermsAndConditions: { type: ['string', 'null'] },
  },
});

const updateStatus = withData({
  type: 'object',
  required: ['document', 'status'],
  properties: {
    document: { type: ['string', 'null'] }, // signed PDF (base64) on approve, null on reject
    status: { type: 'integer' },
  },
});

module.exports = {
  uploadContract,
  downloadUnSignedDocument,
  getRandomNumber,
  getTermsAndConditions,
  updateStatus,
};
