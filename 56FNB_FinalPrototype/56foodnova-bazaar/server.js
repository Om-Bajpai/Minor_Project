'use strict';

const http = require('http');
const { serveStatic } = require('./src/lib/staticServer');
const { handleSearch } = require('./src/routes/search');
const { handlePlatforms } = require('./src/routes/platforms');
const { handleMarketplace, handleBestSellers } = require('./src/routes/catalog');
const { handleSuggestions } = require('./src/routes/suggestions');
const { handleMenuSearch } = require('./src/routes/menuSearch');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/search') {
    await handleSearch(req, res);
    return;
  }

  if (req.method === 'GET' && req.url === '/api/platforms') {
    handlePlatforms(req, res);
    return;
  }

  if (req.method === 'GET' && req.url.startsWith('/api/suggestions')) {
    handleSuggestions(req, res);
    return;
  }

  if (req.method === 'GET' && req.url.startsWith('/api/menu-search')) {
    await handleMenuSearch(req, res);
    return;
  }

  if (req.method === 'GET' && req.url === '/api/bestsellers') {
    handleBestSellers(req, res);
    return;
  }

  if (req.method === 'GET' && req.url === '/api/marketplace') {
    handleMarketplace(req, res);
    return;
  }

  if (req.method === 'GET') {
    serveStatic(req, res);
    return;
  }

  res.writeHead(405, { 'Content-Type': 'text/plain' });
  res.end('Method not allowed');
});

server.listen(PORT, () => {
  console.log(`56FoodNova Bazzar running → http://localhost:${PORT}`);
});
