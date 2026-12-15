// Base service: shared HTTP logic, auth headers, and report attachments for every microservice.
const { test } = require('@playwright/test');
const { ApiResponse } = require('./ApiResponse');
const { redactForReport } = require('./reportHelper');

class BaseService {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   * @param {{ clientId: string, apiKey: string, secretKey: string }} credentials
   */
  constructor(request, credentials) {
    this.request = request;
    this.credentials = credentials;
  }

  authHeaders(overrides = {}) {
    const headers = {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Contracts-ClientId': this.credentials.clientId,
      'X-Contracts-APIKey': this.credentials.apiKey,
      'X-Contracts-Secret': this.credentials.secretKey,
      ...overrides,
    };
    // Allow tests to remove a header by passing it as null/undefined.
    for (const key of Object.keys(headers)) {
      if (headers[key] === null || headers[key] === undefined) delete headers[key];
    }
    return headers;
  }

  async get(path, { params, headers } = {}) {
    return this.send('GET', path, { params, headers });
  }

  async post(path, { data, headers } = {}) {
    return this.send('POST', path, { data, headers });
  }

  async send(method, path, { params, data, headers } = {}) {
    const finalHeaders = headers ?? this.authHeaders();
    const started = Date.now();
    const response = await this.request.fetch(path, {
      method,
      params: cleanParams(params),
      data,
      headers: finalHeaders,
      failOnStatusCode: false,
    });
    const durationMs = Date.now() - started;
    const rawText = await response.text();
    let body = null;
    try {
      body = rawText ? JSON.parse(rawText) : null;
    } catch {
      body = null;
    }

    const apiResponse = new ApiResponse({
      status: response.status(),
      headers: response.headers(),
      body,
      rawText,
      durationMs,
      method,
      url: response.url(),
    });

    await attachToReport(apiResponse, data);
    return apiResponse;
  }
}

function cleanParams(params) {
  if (!params) return undefined;
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null));
}

async function attachToReport(res, requestBody) {
  let info;
  try {
    info = test.info();
  } catch {
    return; // called outside a test (e.g. global setup)
  }
  const summary = {
    request: { method: res.method, url: res.url, body: redactForReport(requestBody) },
    response: { status: res.status, durationMs: res.durationMs, body: redactForReport(res.body ?? res.rawText) },
  };
  await info.attach(`${res.method} ${new URL(res.url).pathname}`, {
    body: JSON.stringify(summary, null, 2),
    contentType: 'application/json',
  });
}

module.exports = { BaseService };
