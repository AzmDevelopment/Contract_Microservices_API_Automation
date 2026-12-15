// JSON schemas for V1 (With Sanad) responses, built from responses captured from the live UAT API.
const { withData, uploadContract, downloadUnSignedDocument } = require('../common/envelope.schema');

const sanadItem = {
  type: 'object',
  required: ['id', 'total_value', 'number', 'due_type', 'status'],
  properties: {
    id: { type: 'string' },
    total_value: { type: 'number' },
    reference_id: { type: ['string', 'null'] },
    number: { type: 'string' },
    created_at: { type: ['string', 'null'] },
    updated_at: { type: ['string', 'null'] },
    due_date: { type: ['string', 'null'] },
    due_type: { type: 'string' },
    status: { type: 'string' },
  },
};

const downloadSanad = withData({
  type: 'object',
  required: ['sanadData', 'uuid', 'sanadGroup'],
  properties: {
    sanadData: { type: 'string', minLength: 1 },
    uuid: { type: 'string' },
    sanadGroup: {
      type: 'object',
      required: ['id', 'status', 'sanad'],
      properties: {
        id: { type: 'string' },
        reference_id: { type: ['string', 'null'] },
        status: { type: 'string' },
        issued_at: { type: ['string', 'null'] },
        approved_at: { type: ['string', 'null'] },
        sanad: { type: 'array', minItems: 1, items: sanadItem },
      },
    },
  },
});

// V1 GetRandomNumber answers asynchronously: { code: "ACCEPTED", message, transactionId }
const getRandomNumber = withData({
  type: 'object',
  required: ['code', 'transactionId'],
  properties: {
    code: { type: 'string' },
    message: { type: 'string' },
    transactionId: { type: 'string', minLength: 1 },
  },
});

// Not yet captured from a live success (needs Nafath approval) - based on ISD v1.2.
const getTermsAndConditions = withData({ type: ['object', 'array'] });
const updateStatus = withData({ type: ['object', 'array'] });

module.exports = {
  uploadContract,
  downloadUnSignedDocument,
  downloadSanad,
  getRandomNumber,
  getTermsAndConditions,
  updateStatus,
};
