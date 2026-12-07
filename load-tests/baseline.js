import http from 'k6/http';
import { check, sleep } from 'k6';
export const options = { vus: 8, duration: '30s', thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<500'] } };
export default function () {
  const base = __ENV.BASE_URL || 'http://127.0.0.1:3000';
  check(http.get(`${base}/health`), { 'health is 200': (r) => r.status === 200 });
  check(http.get(`${base}/api/services`), { 'catalog is 200': (r) => r.status === 200 });
  sleep(0.1);
}
