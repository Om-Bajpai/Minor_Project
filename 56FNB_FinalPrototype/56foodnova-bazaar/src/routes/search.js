'use strict';

const { readJsonBody } = require('../lib/readBody');
const { buildComparison } = require('../lib/compare');

async function handleSearch(req, res) {
  try {
    const body = await readJsonBody(req);
    const result = buildComparison(body);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(result));
  } catch (err) {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: 'Bad request', detail: String((err && err.message) || err) }));
  }
}

module.exports = { handleSearch };
