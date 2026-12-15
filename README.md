# Contracts Microservices – API Automation (V1 · V2 · V3)

Playwright + JavaScript API test suite for the Contracts microservices, built on the Page Object Model pattern
(one **service object** per microservice and version). There are no UI tests.

| Version | Postman folder | Status |
|---|---|---|
| **V1** | `V1 (With Sanad)` | ✅ automated – `tests/v1` |
| **V2** | `V2 (With IAM)` | ✅ automated – `tests/v2` |
| **V3** | `V3 (Without IAM,Sanad)` | ✅ automated – `tests/v3` |

Source of truth: Postman collection **Unified APIs (Microservice)**, Postman environments
`DigitalContracts-UAT` / `DigitalContracts-SB`, *Microservice – Integration Specification Document v1.2* (covers V1), and the
microservice Swagger definitions (`{{microUrl}}/swagger/v1|v2|v3/swagger.json`), which give the request models, such as V3 `iamData`.

## Project structure

Shared code sits at the top level. Everything version-specific is in a `v1` / `v2` / `v3` folder.

```
config/                      shared: env (UAT/SB from .env), error codes, enums
core/                        shared framework: BaseService, ApiResponse, assertions, schema validator, data helper
fixtures/
  base.fixture.js            shared fixtures (config, "uploaded contract" helper)
  v1.fixture.js              V1 services + ready-made V1 contracts
  v2.fixture.js              V2 service  + ready-made V2 contracts
  v3.fixture.js              V3 service  + ready-made V3 contracts (with IAM data)
services/
  v1/  endpoints.js  ContractServiceV1.js  SanadServiceV1.js
  v2/  endpoints.js  ContractServiceV2.js
  v3/  endpoints.js  ContractServiceV3.js
test-data/
  common/  envelope.schema.js           response envelope shared by all versions
  v1/      payloads/  dataBuilder.js  schemas.js
  v2/      payloads/  dataBuilder.js  schemas.js
  v3/      payloads/  dataBuilder.js (adds iamData)  schemas.js
tests/
  v1/  auth/  contract/  sanad/  e2e/
  v2/  auth/  contract/  e2e/
  v3/  auth/  contract/  e2e/
```

Each version is its own Playwright **project** (`v1`, `v2`, `v3`), so the HTML report groups results by version.

## APIs covered

| Version | Endpoint | Method |
|---|---|---|
| V1 | `/api/v1/contract/UploadContractWithSanad` | POST |
| V1 | `/api/v1/contract/UploadContractTemplateWithSanad` | POST |
| V1 | `/api/v1/contract/DownloadUnSignedDocument` | GET |
| V1 | `/api/v1/contract/GetRandomNumber` | GET |
| V1 | `/api/v1/contract/GetTermsAndConditions` | GET |
| V1 | `/api/v1/contract/UpdateStatus` | POST |
| V1 | `/api/v1/sanad/DownloadSanad` | GET |
| V2 | `/api/v2/contract/UploadContract` | POST |
| V2 | `/api/v2/contract/UploadContractTemplate` | POST |
| V2 | `/api/v2/contract/DownloadUnSignedDocument` | GET |
| V2 | `/api/v2/contract/GetRandomNumber` | GET |
| V2 | `/api/v2/contract/GetTermsAndConditions` | GET |
| V2 | `/api/v2/contract/UpdateStatus` | POST |
| V3 | `/api/v3/contract/UploadContract` | POST |
| V3 | `/api/v3/contract/UploadContractTemplate` | POST |
| V3 | `/api/v3/contract/DownloadUnSignedDocument` | GET |
| V3 | `/api/v3/contract/GetTermsAndConditions` | GET |
| V3 | `/api/v3/contract/UpdateStatus` | POST |

## Setup

```bash
npm install
cp .env.example .env     # then fill in ClientId / APIKey / Secret (from Postman env or portal > API Settings)
```

## Running

```bash
npm test                 # all versions, environment from TEST_ENV in .env (default UAT)
npm run test:v1          # only V1
npm run test:v2          # only V2
npm run test:v3          # only V3
npm run test:uat         # force UAT     |  npm run test:sb   # force SB
npm run test:smoke       # @smoke   – one happy path per API
npm run test:negative    # @negative – validation / auth / not-found cases
npm run test:e2e         # @e2e     – lifecycle flows
npm run report           # HTML report (each request/response is attached to its test)
```

Tags can be combined with a version, e.g. `npx playwright test --project=v2 --grep @smoke`.

## CI/CD (GitHub Actions)

There is one workflow per environment. Each runs V1, V2 and V3 as parallel jobs.

| Workflow (Actions tab) | File | Runs automatically | Run manually |
|---|---|---|---|
| **API Tests - UAT** | [api-tests-uat.yml](.github/workflows/api-tests-uat.yml) | Push / pull request to `main`, nightly 02:00 UTC (Sun–Thu) | Yes |
| **API Tests - SB** | [api-tests-sb.yml](.github/workflows/api-tests-sb.yml) | No | Yes |

To run one by hand: Actions → pick the workflow → *Run workflow* → choose the version (all/v1/v2/v3) and, optionally, a tag such as `@smoke`.

Each job writes a pass/fail/flaky summary to the run page and uploads the HTML report as an artifact (kept 14 days).

**One-time setup** (Settings → Secrets and variables → Actions):

- **Secrets:** `UAT_CLIENT_ID`, `UAT_API_KEY`, `UAT_SECRET_KEY` and, for SB runs, `SB_CLIENT_ID`, `SB_API_KEY`, `SB_SECRET_KEY`.
- **Variables (optional):** `UAT_MICRO_URL`, `SB_MICRO_URL` (default to the public URLs), `UAT_NAFATH_APPROVED_CONTRACT`, `UAT_NAFATH_APPROVED_BENEFICIARY`, `UAT_V3_TEMPLATE_CODE`, `SB_NAFATH_APPROVED_CONTRACT`, `SB_NAFATH_APPROVED_BENEFICIARY`.

A job fails straight away with a clear message if the credentials for the chosen environment are missing.

## V1 vs V2 vs V3 behaviour

| | V1 (With Sanad) | V2 (With IAM) | V3 (Without IAM, Sanad) |
|---|---|---|---|
| Upload body | beneficiaries + `sanadGroupRequest` | beneficiaries only | beneficiaries + **`iamData`** per beneficiary (client supplies the IAM claims) |
| Sanad API | DownloadSanad | – | – |
| GetRandomNumber | async: `{ code: "ACCEPTED", transactionId }` | sync: `{ transactionId, random }` | **not available** (404) |
| GetTermsAndConditions / UpdateStatus | need the beneficiary to approve Nafath first (manual) → positive tests gated | work right away → fully automated | work right away → fully automated |
| Template used by tests | `tmp_pdf_ms_002` | `tmp_ms_01` | `tmp_ms_01` (Postman's `tmp_ms_02` does not exist on UAT – override with `<ENV>_V3_TEMPLATE_CODE` in .env) |

### V1 Nafath-dependent tests (manual step)

V1 `GetTermsAndConditions` and `UpdateStatus` only succeed after the beneficiary approves the Nafath request on
their phone. Their positive tests are **skipped** unless `UAT_NAFATH_APPROVED_CONTRACT` (and
`UAT_NAFATH_APPROVED_BENEFICIARY`) are set in `.env`, after which you run `npx playwright test --project=v1 --grep @nafath`.
When the external Nafath/Nafith service is unreachable (`E0071`), the V1 GetRandomNumber positive test is skipped
with the reason shown in the report.

## Known issues

Known defects are covered by `test.fail()` tests, which stay **green while the bug exists**. When a bug is fixed
its test turns red (meaning "expected to fail but passed"); remove the `test.fail` line at that point.

### V1 – API behaviour vs ISD v1.2 (UAT, 2026-12-15)

| # | Area | ISD says | API actually does |
|---|---|---|---|
| 1 | UploadContractWithSanad | `description`, `beneficiaryEmail`, `country_of_payment`, `city_of_payment` are **Optional** | Omitting any of them → `400 E0207` (sending `""` works) – `test.fail` |
| 2 | Missing required fields | `E0003` | `E0207` |
| 3 | Invalid city of issuance | `E0106` | `E0237 City of issuance is invalid` |
| 4 | Sanad `max_approve_duration` out of range | `E0112` | `E0242 Duration is invalid` |
| 5 | Empty `contractBeneficiaries` | – | `errorCode: "contractBeneficiaries"` (not an E-code), body `httpCode: 0` with HTTP 400 |
| 6 | Auth header name | `X-Contracts-SecretKey` | `X-Contracts-Secret`; wrong secret → `E0208 Invalid Signature` (undocumented) |
| 7 | DownloadSanad response | camelCase, includes `sanadApprovalURL` | snake_case, no `sanadApprovalURL`; `approved_at` filled while `Pending`; `due_date` `01/01/0001` |
| 8 | GetTermsAndConditions | `POST` with body | `GET` with query params |
| 9 | GetRandomNumber response | `data: [{ transactionId, random }]` | `data: { code, message, transactionId }` |
| 10 | Missing query params | – | HTTP 400 with an **empty** body |
| 11 | DownloadUnSignedDocument | – | only for template contracts; others → `E0005` |
| 12 | Base path | `{{BaseURL}}/api/Contract/...` | `{{microUrl}}/api/v1/contract/...`, `/api/v1/sanad/...` |

### V2 (UAT, 2026-12-15) – no V2 ISD available, compared with V1 ISD and normal API expectations

| # | Area | Expected | API actually does |
|---|---|---|---|
| 1 | UpdateStatus – sign twice | second signature by the same beneficiary rejected | **accepted again (HTTP 200)** – `test.fail` |
| 2 | UpdateStatus – `status` values | ISD documents 1 Approve / 2 Reject | Swagger enum allows **1–4**; 3/4 are accepted but undocumented; 0 and 5 → `E0203 Status not found` (tested) |
| 3 | UpdateStatus – success body | `httpCode: 200` | `httpCode: 0` with HTTP 200 – `test.fail` |
| 4 | UploadContract – response time max | max 10080 (ISD) / message says "5 days" (7200) | **10081 and even 100000 accepted**; 1,000,000 rejected with `E0104` – `test.fail` |
| 5 | UploadContractTemplate – `templateData` not JSON | 400 validation error (`E0206`) | **HTTP 500 `E0166 Transaction failed`** – `test.fail` |
| 6 | UploadContract – `signPageCode: 8` (SPECIFY) | accepted (ISD enum) | `400 SignPageCode "must be in valid range"` – `test.fail` |
| 7 | UploadContract – `pageNumberCoordinates` | optional unless SPECIFY | required for every sign page (`PageNumberCoordinatesList`, body `httpCode: 0`) – `test.fail` |
| 8 | UploadContract – `description` / `beneficiaryEmail` omitted | optional | `400 E0207` (same as V1) – `test.fail` |
| 9 | UpdateStatus without `document` | business error | `errorCode "D-00" "Value cannot be null."` – internal message, body `httpCode: 0` |
| 10 | UpdateStatus with invalid base64 `document` | standard error envelope | HTTP 400 with an **empty** body |
| 11 | GetTermsAndConditions – unknown contract | `E0005 Contract not found` (like all other APIs) | `E0115 Individual can not take action on this contract` |
| 12 | Error codes differ from V1 | – | response time `E0104` (V1 `E0112`); new: `E0247` national ID, `E0257` region, `E00310` language, `E00330` colliding signature boxes |
| 13 | GetRandomNumber on a signed contract | – | still returns a new random number |

### V3 (UAT, 2026-12-15) – compared with the V3 Swagger model and V2 behaviour

| # | Area | Expected | API actually does |
|---|---|---|---|
| 1 | Postman V3 UploadContractTemplate | works as saved | fails: no `iamData` → `E0346 IAM Data is required for each beneficiary`; template `tmp_ms_02` → `E0075` (doesn't exist on UAT). Tests use `tmp_ms_01` + generated `iamData` |
| 2 | `iamData` validation | identity / expiry checked | **not validated**: another person's ID, an expired token and `{}` are all accepted – `test.fail` |
| 3 | `iamData` required? | consistent | UploadContractTemplate requires it (`E0346`), UploadContract accepts beneficiaries **without** it – `test.fail` |
| 4 | UpdateStatus – sign twice | rejected | accepted again (HTTP 200) – `test.fail` (same as V2) |
| 5 | Response time max | max 10080 | 100000 accepted – `test.fail` (same as V2) |
| 6 | `templateData` not JSON | 400 `E0206` | HTTP 500 `E0166` – `test.fail` (same as V2) |
| 7 | UpdateStatus success body | `httpCode: 200` | `httpCode: 0` – `test.fail` (same as V2) |
| 8 | `description` omitted | optional | `E0207` – `test.fail` (same as V1/V2) |
| 9 | `signPageCode: 8` (SPECIFY) with coordinates | accepted | rejected with a contradictory message: "Page number should be null when Sign Page Code is not SPECIFY" |
| 10 | GetTermsAndConditions – unknown contract | `E0005` | `E0115` (same as V2) |

### Not covered (not in Postman)

The V1 Swagger also exposes `GET /api/v1/contract/GetContractDetails` and `POST /api/v1/contract/CheckAuthenticationStatus`,
and every version exposes `/health` and `/health/saas`. They are not in the Postman collection, so they are not automated yet.

## Notes

- Every upload test creates a real contract on the target environment (unique `auto_v1_…` / `auto_v2_…` / `auto_v3_…` numbers).
- Beneficiary test data (IDs 1010056347 / 1010056396) comes from the Postman request bodies in `test-data/<version>/payloads/`.
- `retries: 1` – a test that passes on retry is shown as **flaky**, which flags short-lived environment problems.
- `.env` is git-ignored. Never commit credentials.

## Adding a new version (e.g. V4)

1. Save the Postman request bodies to `test-data/v4/payloads/`, then add `test-data/v4/dataBuilder.js` and `schemas.js`.
2. Add `services/v4/endpoints.js` and `ContractServiceV4.js` (extends `core/BaseService`).
3. Add `fixtures/v4.fixture.js` (copy `v3.fixture.js`).
4. Write specs in `tests/v4/{auth,contract,e2e}`.
5. Add `{ name: 'v4', testDir: './tests/v4' }` to `projects` in `playwright.config.js` and a `test:v4` script.
