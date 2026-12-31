'use strict';

const { getSuggestions, parseSearch } = require('../lib/searchIntelligence');

function handleSuggestions(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const query = url.searchParams.get('q') || '';
  const result = parseSearch(query);
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ ok: true, suggestions: getSuggestions(query), parsed: result }));
}

module.exports = { handleSuggestions };
