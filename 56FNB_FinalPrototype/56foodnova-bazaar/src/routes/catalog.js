'use strict';

const { buildCatalog, buildBestSellers } = require('../lib/catalog');

function handleMarketplace(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(buildCatalog()));
}

function handleBestSellers(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(buildBestSellers()));
}

module.exports = { handleMarketplace, handleBestSellers };
