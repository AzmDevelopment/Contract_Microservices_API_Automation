// Enum values from the Microservice ISD (section 3.1).
module.exports = {
  sanadType: { SINGLE: 'single', MULTIPLE: 'multiple' },
  sanadDueType: { DATE: 'date', UPON_REQUEST: 'upon request' },
  region: { NORTHERN: 1, CENTRAL: 2, EASTERN: 3, SOUTHERN: 4, WESTERN: 5 },
  signPage: { FIRST: 1, SECOND: 2, SECOND_LAST: 5, LAST: 6, ALL: 7, SPECIFY: 8 },
  // ISD documents 1 and 2; Swagger enum UpdateContractStatus allows 1..4 (3/4 undocumented).
  status: { APPROVE: 1, REJECT: 2, MAX: 4 },
  contractStatusCode: { PENDING: '2' },
  responseTime: { MIN: 5, MAX: 10080 },
};
