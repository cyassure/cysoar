'use strict';
// Checks X-Cy360-Signature on the Cy360 events receiver (2026-12-20).
//
// Cy360 signs every event: X-Cy360-Signature: t=<unix>,v1=<hex HMAC-SHA256
// of "<t>.<raw body>"> (cy360_sdk.soar_webhook). For CySOAR on the same
// server the key is the server's CySOAR secret, which the Cy360 install puts
// in this container's CY360_WEBHOOK_SECRET. The signature covers the raw
// bytes, so this runs as Node-RED httpNodeMiddleware — before the http-in
// node parses the JSON — on the Cy360 paths only, then hands the parsed body
// on (req._body tells the parsers it is done). Anything unsigned, wrongly
// signed or older than 5 minutes gets 401; no secret configured gets 503,
// never a pass.
const crypto = require('crypto');

const PATHS = /^\/webhook\/(cy360(\/[^/]+)?|incident)\/?$/;
const TOLERANCE_SECONDS = 300;
const MAX_BYTES = 5 * 1024 * 1024;

function parseHeader(header) {
  let ts = null;
  const sigs = [];
  for (const part of String(header || '').split(',')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k === 't' && /^\d+$/.test(v)) ts = parseInt(v, 10);
    else if (k === 'v1' && /^[0-9a-f]{64}$/i.test(v)) sigs.push(v.toLowerCase());
  }
  return { ts, sigs };
}

function verify(body, header, secret, nowSeconds) {
  const { ts, sigs } = parseHeader(header);
  if (ts === null || !sigs.length) return false;
  if (Math.abs(nowSeconds - ts) > TOLERANCE_SECONDS) return false;
  const want = Buffer.from(crypto.createHmac('sha256', secret)
    .update(Buffer.concat([Buffer.from(ts + '.'), body])).digest('hex'));
  return sigs.some(s => crypto.timingSafeEqual(Buffer.from(s), want));
}

function reply(res, status, error) {
  res.status(status).set('content-type', 'application/json').send(JSON.stringify({ error }));
}

function middleware(req, res, next) {
  if (req.method !== 'POST' || !PATHS.test(req.path)) return next();
  if (req.cy360Verified) return next();   // already checked for this request
  const secret = (process.env.CY360_WEBHOOK_SECRET || '').trim();
  if (!secret) {
    return reply(res, 503, 'CySOAR has no Cy360 webhook secret: in Cy360, click Update on CySOAR (Marketplace → SOAR).');
  }
  const chunks = [];
  let size = 0;
  let done = false;
  req.on('data', c => {
    if (done) return;
    size += c.length;
    if (size > MAX_BYTES) { done = true; reply(res, 413, 'event too large'); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('error', () => { if (!done) { done = true; reply(res, 400, 'could not read the event'); } });
  req.on('end', () => {
    if (done) return;
    done = true;
    const body = Buffer.concat(chunks);
    if (!verify(body, req.headers['x-cy360-signature'], secret, Math.floor(Date.now() / 1000))) {
      return reply(res, 401, 'missing, invalid or expired X-Cy360-Signature');
    }
    try {
      req.body = body.length ? JSON.parse(body.toString('utf8')) : {};
    } catch (e) {
      return reply(res, 400, 'the event is not JSON');
    }
    req._body = true;
    req.cy360Verified = true;
    next();
  });
}

module.exports = { middleware, verify, parseHeader, PATHS, TOLERANCE_SECONDS };
