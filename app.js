'use strict';

const http = require('node:http');
const { URL } = require('node:url');

const services = Object.freeze([
  { id: 'library', name: 'Library', description: 'Study spaces and borrowing support' },
  { id: 'transport', name: 'Campus Transport', description: 'Shuttle schedules and route information' },
  { id: 'it-help', name: 'IT Help Desk', description: 'Account and classroom technology support' },
]);

// Retained from the original starter so existing consumers keep working.
function add(a, b) {
  return a + b;
}

function getService(id) {
  if (typeof id !== 'string' || id.length === 0) return null;
  return services.find((service) => service.id === id) ?? null;
}

function createApp({ message = process.env.APP_MESSAGE || 'Campus Service is ready' } = {}) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(JSON.stringify(body));
    };

    if (req.method === 'GET' && url.pathname === '/health') return send(200, { status: 'ok' });
    if (req.method === 'GET' && url.pathname === '/') return send(200, { name: 'Campus Service', message, endpoints: ['/health', '/api/services', '/api/services/:id'] });
    if (req.method === 'GET' && url.pathname === '/api/services') return send(200, { services });
    const match = url.pathname.match(/^\/api\/services\/([^/]+)$/);
    if (req.method === 'GET' && match) {
      let id;
      try {
        id = decodeURIComponent(match[1]);
      } catch {
        return send(400, { error: 'Invalid service identifier encoding' });
      }
      const service = getService(id);
      return service ? send(200, { service }) : send(404, { error: 'Service not found' });
    }
    if (req.method === 'GET') return send(404, { error: 'Route not found' });
    res.setHeader('allow', 'GET');
    return send(405, { error: 'Method not allowed' });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 to 65535');
  createApp().listen(port, '0.0.0.0', () => process.stdout.write(`Campus Service listening on ${port}\n`));
}

module.exports = { add, createApp, getService, services };
