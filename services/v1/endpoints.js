// V1 (With Sanad) endpoint paths in one place, relative to the microservice base URL.
const V1 = '/api/v1';

module.exports = {
  contract: {
    uploadContractWithSanad: `${V1}/contract/UploadContractWithSanad`,
    uploadContractTemplateWithSanad: `${V1}/contract/UploadContractTemplateWithSanad`,
    downloadUnSignedDocument: `${V1}/contract/DownloadUnSignedDocument`,
    getRandomNumber: `${V1}/contract/GetRandomNumber`,
    getTermsAndConditions: `${V1}/contract/GetTermsAndConditions`,
    updateStatus: `${V1}/contract/UpdateStatus`,
  },
  sanad: {
    downloadSanad: `${V1}/sanad/DownloadSanad`,
  },
};
