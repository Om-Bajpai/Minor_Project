'use strict';

const { menuSearch } = require('../lib/menuSearch');

async function handleMenuSearch(req, res) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  try {
    const url = new URL(req.url, 'http://localhost');
    const result = await menuSearch(url.searchParams.get('q'));
    res.writeHead(result.ok ? 200 : 400, headers);
    res.end(JSON.stringify(result));
  } catch (err) {
    res.writeHead(500, headers);
    res.end(JSON.stringify({ ok: false, reason: 'server-error', results: [], sources: [] }));
  }
}

module.exports = { handleMenuSearch };
