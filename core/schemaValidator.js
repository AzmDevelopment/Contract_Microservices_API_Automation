// JSON-schema validation with readable failure messages.
const Ajv = require('ajv');
const { expect } = require('@playwright/test');

const ajv = new Ajv({ allErrors: true, strict: false });
const cache = new Map();

function expectSchema(body, schema) {
  let validate = cache.get(schema);
  if (!validate) {
    validate = ajv.compile(schema);
    cache.set(schema, validate);
  }
  const valid = validate(body);
  const errors = (validate.errors || []).map((e) => `${e.instancePath || '(root)'} ${e.message}`);
  expect(valid, `Response does not match schema:\n${errors.join('\n')}`).toBe(true);
}

module.exports = { expectSchema };
