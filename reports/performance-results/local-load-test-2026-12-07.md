# Local k6 results — 7 December 2026

**Target:** Campus Service API on `127.0.0.1:3000`, started with `npm start` on the local Windows host. Tests stayed on this machine and did not use Docker because the Docker Desktop engine was unavailable.

**Tool:** k6 v2.4.0 standalone Windows binary, downloaded from the official Grafana k6 GitHub release and verified against its published SHA-256 checksum. The archive SHA-256 matched `aaa90b3afc336faf90172c7addf45c4f41305f6f188e3d564f79466e80ac68e3`.

| Scenario | Load | Requests | Avg latency | P95 latency | Requests/s | Error rate | Outcome |
|---|---:|---:|---:|---:|---:|---:|---|
| Baseline | 8 VUs, 30 s | 4,586 | 1.62 ms | 4.45 ms | 152.38 | 0.00% | Passed |
| Stress | ramp 10→25→50 VUs, 105 s | 850,622 | 2.41 ms | 8.68 ms | 8,101.10 | 0.00% | Passed; observed 49 VUs, configured peak 50 |
| Spike | ramp 5→60 then down, 50 s | 402,888 | 4.13 ms | 11.34 ms | 8,057.61 | 0.00% | Passed; observed peak 60 VUs |
| Soak | 10 VUs, 5 min | 29,420 | 1.29 ms | 3.86 ms | 98.02 | 0.00% | Passed |

All four profiles passed their configured thresholds (`P95 < 500 ms`, error rate `< 1%`). The stress and spike profiles did not find a breaking point at the tested levels. These are local development-host measurements, not a production capacity claim. No before/after optimization is reported because no bottleneck was demonstrated and the test setup was native Node rather than a Docker container.

Raw k6 logs and summary JSON files are stored alongside this table. The CI short-profile data is in `ci-load-test-2026-12-07.txt`; GitHub run 47799360038 uploaded the JSON artifact after the permissions fix.
