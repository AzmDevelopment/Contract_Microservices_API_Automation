// Loads environment settings (UAT / SB) from .env and exposes one resolved config object.
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const SUPPORTED_ENVS = ['UAT', 'SB'];
const TEST_ENV = (process.env.TEST_ENV || 'UAT').toUpperCase();

if (!SUPPORTED_ENVS.includes(TEST_ENV)) {
  throw new Error(`Unsupported TEST_ENV "${TEST_ENV}". Use one of: ${SUPPORTED_ENVS.join(', ')}`);
}

function required(name) {
  const value = process.env[`${TEST_ENV}_${name}`];
  if (!value) {
    throw new Error(`Missing ${TEST_ENV}_${name} in .env (copy .env.example to .env and fill it in)`);
  }
  return value;
}

const config = {
  env: TEST_ENV,
  microUrl: required('MICRO_URL'),
  credentials: {
    clientId: required('CLIENT_ID'),
    apiKey: required('API_KEY'),
    secretKey: required('SECRET_KEY'),
  },
  // Optional: a contract whose beneficiary already approved the Nafath request.
  // Enables the positive GetTermsAndConditions / UpdateStatus tests.
  nafathApprovedContract: process.env[`${TEST_ENV}_NAFATH_APPROVED_CONTRACT`] || '',
  nafathApprovedBeneficiary: process.env[`${TEST_ENV}_NAFATH_APPROVED_BENEFICIARY`] || '1010056347',
};

module.exports = config;
