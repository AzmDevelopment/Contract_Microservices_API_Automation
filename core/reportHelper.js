// Keeps report attachments readable: long base64 strings (PDFs, signatures) are shortened.
const MAX_STRING = 200;

function redactForReport(value) {
  if (value === undefined) return undefined;
  return JSON.parse(
    JSON.stringify(value, (_key, v) =>
      typeof v === 'string' && v.length > MAX_STRING ? `${v.slice(0, 40)}...<${v.length} chars>` : v
    )
  );
}

module.exports = { redactForReport };
