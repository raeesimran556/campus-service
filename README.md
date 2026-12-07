# Campus Service

[![Campus Service CI](https://github.com/raeesimran556/campus-service/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/raeesimran556/campus-service/actions/workflows/ci.yml)

A small HTTP API for campus service information, extended from the repository's original Node.js starter as a practical CI/CD lab.

## Features

- Health check endpoint for container and deployment smoke tests.
- Read-only catalog and detail endpoints for library, transport, and IT help services.
- JSON errors for unknown routes and unsupported methods.
- Configurable welcome message and port through environment variables.
- Node test-runner tests, built-in coverage enforcement, Docker packaging, CI, GHCR publish, and isolated deployment simulations.

## Technology

Node.js 22+, built-in `node:http` and `node:test`, Docker, GitHub Actions, k6.

## Run locally

```sh
npm ci
npm start
```

The API listens on port 3000 by default. Set `PORT` and `APP_MESSAGE` to customize it. `.env.example` documents names; Node does not automatically load `.env` files.

## API

| Method | Path | Success | Purpose |
|---|---|---:|---|
| GET | `/` | 200 | Service name, welcome message, endpoint list |
| GET | `/health` | 200 | Health check |
| GET | `/api/services` | 200 | List services |
| GET | `/api/services/:id` | 200 / 404 | Return a service or not-found error |

## Test and lint

```sh
npm run lint
npm test
npm run test:coverage
```

Coverage is measured with the built-in Node test runner and enforces an 80% line threshold for `app.js`.

## Docker

```sh
docker build -t campus-service:local .
docker run --rm -p 3000:3000 -e APP_MESSAGE='Welcome to campus' campus-service:local
```

The image runs as the unprivileged `node` user. Docker commands require a running Docker daemon.

## Load testing

The scripts in `load-tests/` cover baseline, stress, spike, soak and short CI scenarios. Run with a local k6 installation against a locally running instance, for example `k6 run load-tests/baseline.js`. The assignment report records only measurements actually collected; the current local environment did not have a running Docker daemon or k6 executable.

## Assignment status

See [LAB_REPORT.md](LAB_REPORT.md) for verified implementation, existing repository history, measured results and limitations. See [PIPELINE.md](PIPELINE.md) for workflow design and safety boundaries.
