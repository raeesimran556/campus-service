import http from 'k6/http';
import { check } from 'k6';
export const options = { stages: [{ duration: '10s', target: 5 }, { duration: '5s', target: 60 }, { duration: '20s', target: 60 }, { duration: '10s', target: 5 }, { duration: '5s', target: 0 }], thresholds: { http_req_failed: ['rate<0.01'] } };
export default function () { const base = __ENV.BASE_URL || 'http://127.0.0.1:3000'; check(http.get(`${base}/health`), { 'health is 200': (r) => r.status === 200 }); check(http.get(`${base}/api/services`), { 'catalog is 200': (r) => r.status === 200 }); }
