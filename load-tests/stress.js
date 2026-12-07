import http from 'k6/http';
import { check } from 'k6';
export const options = { stages: [{ duration: '30s', target: 10 }, { duration: '30s', target: 25 }, { duration: '30s', target: 50 }, { duration: '15s', target: 0 }], thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<500'] } };
export default function () { const base = __ENV.BASE_URL || 'http://127.0.0.1:3000'; check(http.get(`${base}/api/services`), { 'catalog is 200': (r) => r.status === 200 }); check(http.get(`${base}/api/services/library`), { 'detail is 200': (r) => r.status === 200 }); }
