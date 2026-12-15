// JSON schemas for V3 (Without IAM, Sanad) responses - same shapes as V2, captured from the live UAT API.
const { uploadContract, downloadUnSignedDocument } = require('../common/envelope.schema');
const { getTermsAndConditions, updateStatus } = require('../v2/schemas');

module.exports = { uploadContract, downloadUnSignedDocument, getTermsAndConditions, updateStatus };
