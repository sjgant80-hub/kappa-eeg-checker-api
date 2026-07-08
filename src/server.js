// κ-EEG Checker API · HTTP proxy over the SDK
// Endpoints:
//   POST /parse       { format: "edf"|"bdf"|"csv"|"json", data: base64|string }
//   POST /entropy     { series, m?, r? }
//   POST /multiscale  { series, m?, rFrac?, scales? }
//   POST /analyze     { sessions | channels, ...opts }
//   GET  /bands       → 7 κ-bands
//   GET  /health      → { ok: true }

import http from 'node:http';
import {
  parseEDF, parseBDF, parseCSV, parseJSON,
  sampleEntropy, multiscaleEntropy,
  analyzeSession, buildReport,
  KAPPA_BANDS, KAPPA, PHI
} from '@ai-native-solutions/kappa-eeg-checker-sdk';

const PORT = process.env.PORT || 8080;

function json(res, status, body) {
  const s = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(s),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(s);
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { throw new Error('invalid JSON body'); }
}

function stdOf(series) {
  const m = series.reduce((a, b) => a + b, 0) / series.length;
  return Math.sqrt(series.reduce((a, b) => a + (b - m) ** 2, 0) / series.length);
}

function b64ToArrayBuffer(b64) {
  const buf = Buffer.from(b64, 'base64');
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;

  if (req.method === 'OPTIONS') { json(res, 204, {}); return; }

  try {
    if (path === '/health' && req.method === 'GET') {
      json(res, 200, { ok: true, tool: 'kappa-eeg-checker-api', version: '1.0.0' });
      return;
    }
    if (path === '/bands' && req.method === 'GET') {
      json(res, 200, {
        kappa: KAPPA,
        phi: PHI,
        spine: [2, 3, 5, 7, 11, 13, 17],
        bands: KAPPA_BANDS.map(b => ({
          name: b.name, glyph: b.glyph, ring: b.ring,
          min: b.min === -Infinity ? null : b.min,
          max: b.max === Infinity ? null : b.max,
          colour: b.colour, orphan: !!b.orphan
        }))
      });
      return;
    }

    if (path === '/parse' && req.method === 'POST') {
      const body = await readBody(req);
      const format = (body.format || 'json').toLowerCase();
      let parsed;
      if (format === 'edf') parsed = parseEDF(b64ToArrayBuffer(body.data));
      else if (format === 'bdf') parsed = parseBDF(b64ToArrayBuffer(body.data));
      else if (format === 'csv') parsed = parseCSV(body.data, { sampleRate: body.sampleRate });
      else parsed = parseJSON(body.data);
      json(res, 200, parsed);
      return;
    }

    if (path === '/entropy' && req.method === 'POST') {
      const { series, m = 2, r } = await readBody(req);
      if (!Array.isArray(series)) throw new Error('series must be an array');
      const rVal = r ?? 0.15 * stdOf(series);
      json(res, 200, { entropy: sampleEntropy(series, m, rVal), m, r: rVal });
      return;
    }

    if (path === '/multiscale' && req.method === 'POST') {
      const { series, m = 2, rFrac = 0.15, scales = 20 } = await readBody(req);
      if (!Array.isArray(series)) throw new Error('series must be an array');
      const mse = multiscaleEntropy(series, m, rFrac, scales);
      json(res, 200, { curve: mse.mse, scales: mse.scales, r: mse.r, std: mse.std });
      return;
    }

    if (path === '/analyze' && req.method === 'POST') {
      const body = await readBody(req);
      const opts = {
        m: body.m, rFrac: body.rFrac, maxTau: body.maxTau,
        cap: body.cap, channelSelect: body.channelSelect, mode: body.mode
      };
      if (Array.isArray(body.sessions)) {
        const sessions = body.sessions.map(s => ({
          labels: s.labels || s.channels.map((_, i) => 'ch' + i),
          channels: s.channels,
          sampleRate: s.sampleRate || s.channels.map(() => 256),
          label: s.label, source: s.source, format: s.format
        }));
        json(res, 200, buildReport(sessions, opts));
      } else if (Array.isArray(body.channels)) {
        const session = {
          labels: body.labels || body.channels.map((_, i) => 'ch' + i),
          channels: body.channels,
          sampleRate: body.sampleRate || body.channels.map(() => 256),
          label: body.label || 'session',
          format: body.format || 'JSON'
        };
        json(res, 200, analyzeSession(session, opts));
      } else {
        throw new Error('body must contain "sessions" (array) or "channels" (array of arrays)');
      }
      return;
    }

    json(res, 404, { error: 'not found', path });
  } catch (err) {
    json(res, 400, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`κ-EEG Checker API · http://0.0.0.0:${PORT}`);
});
