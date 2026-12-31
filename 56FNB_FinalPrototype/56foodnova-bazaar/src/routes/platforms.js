'use strict';

const { PLATFORMS } = require('../providers');

function handlePlatforms(req, res) {
  const list = Object.values(PLATFORMS).map((p) => ({ key: p.key, label: p.label }));
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(list));
}

module.exports = { handlePlatforms };
