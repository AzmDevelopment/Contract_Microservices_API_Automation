// Standard response envelope shared by all microservice versions:
// { data, xmlData, messages: [{ errorCode, message }], httpCode, succeeded }
const envelope = {
  type: 'object',
  required: ['data', 'messages', 'httpCode', 'succeeded'],
  properties: {
    data: {},
    xmlData: { type: ['string', 'null'] },
    messages: {
      type: 'array',
      items: {
        anyOf: [
          { type: 'string' },
          {
            type: 'object',
            required: ['errorCode', 'message'],
            properties: { errorCode: { type: 'string' }, message: { type: 'string' } },
          },
        ],
      },
    },
    httpCode: { type: 'integer' },
    succeeded: { type: 'boolean' },
  },
};

/** Envelope with a specific schema for `data`. */
const withData = (dataSchema) => ({
  ...envelope,
  properties: { ...envelope.properties, data: dataSchema },
});

/** createdOn / timestamps like 2026-12-15T10:26:31.36+03:00 */
const isoDateTime = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}' };

/** Upload response is the same in every version. */
const uploadContract = withData({
  type: 'object',
  required: ['contractNumber', 'contractStatusCode', 'createdOn'],
  properties: {
    contractNumber: { type: 'string' },
    contractStatusCode: { type: 'string' },
    createdOn: isoDateTime,
  },
});

const downloadUnSignedDocument = withData({
  type: 'object',
  required: ['file'],
  properties: { file: { type: 'string', minLength: 1 } },
});

module.exports = { envelope, withData, isoDateTime, uploadContract, downloadUnSignedDocument };
