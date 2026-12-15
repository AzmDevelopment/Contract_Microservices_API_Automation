// V3 (Without IAM, Sanad) endpoint paths, relative to the microservice base URL.
// V3 has no GetRandomNumber - the client sends each beneficiary's IAM data in the upload instead.
const V3 = '/api/v3';

module.exports = {
  contract: {
    uploadContract: `${V3}/contract/UploadContract`,
    uploadContractTemplate: `${V3}/contract/UploadContractTemplate`,
    downloadUnSignedDocument: `${V3}/contract/DownloadUnSignedDocument`,
    getTermsAndConditions: `${V3}/contract/GetTermsAndConditions`,
    updateStatus: `${V3}/contract/UpdateStatus`,
  },
};
