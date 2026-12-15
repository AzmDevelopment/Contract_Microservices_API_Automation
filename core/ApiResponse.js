// Wrapper around a Playwright APIResponse with the body already parsed.
class ApiResponse {
  constructor({ status, headers, body, rawText, durationMs, method, url }) {
    this.status = status;
    this.headers = headers;
    this.body = body; // parsed JSON, or null when the body is empty / not JSON
    this.rawText = rawText;
    this.durationMs = durationMs;
    this.method = method;
    this.url = url;
  }

  get succeeded() {
    return this.body?.succeeded;
  }

  get data() {
    return this.body?.data;
  }

  get messages() {
    return this.body?.messages ?? [];
  }

  get errorCodes() {
    return this.messages.map((m) => (typeof m === 'string' ? m : m.errorCode));
  }

  get firstErrorCode() {
    return this.errorCodes[0];
  }
}

module.exports = { ApiResponse };
