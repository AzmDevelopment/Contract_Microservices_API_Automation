// V2 (With IAM) endpoint paths, relative to the microservice base URL.
const V2 = '/api/v2';

module.exports = {
  contract: {
    uploadContract: `${V2}/contract/UploadContract`,
    uploadContractTemplate: `${V2}/contract/UploadContractTemplate`,
    downloadUnSignedDocument: `${V2}/contract/DownloadUnSignedDocument`,
    getRandomNumber: `${V2}/contract/GetRandomNumber`,
    getTermsAndConditions: `${V2}/contract/GetTermsAndConditions`,
    updateStatus: `${V2}/contract/UpdateStatus`,
  },
};
