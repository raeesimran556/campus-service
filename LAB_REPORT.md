# CI/CD Lab Assignment — GitHub Actions

**Student:** Raees Imran  
**Subject:** AI-Driven Software Development  
**Project:** Campus Service  
**Repository:** [raeesimran556/campus-service](https://github.com/raeesimran556/campus-service)  
**Preparation date:** 7 December 2026

> This report uses checked local results and public repository history. It does not present proposed workflows, screenshots, deployments, or performance runs as completed evidence. The task workspace was initially empty; the public repository was cloned to `campus-service/`, retaining its existing history. A local branch `lab/ci-cd-complete` holds the changes. Its push and pull request have not yet been completed.

## Introduction and objectives

Campus Service began as a Node.js `add(a,b)` starter with two tests. Its Git history also contains a basic CI workflow, an intentional failing test branch, a merge-conflict exercise, and Docker Compose exercises. This work preserves that history and extends the same project into a small HTTP API for campus service information.

The objectives are to provide a useful API, test it automatically, enforce measurable coverage, build a least-privilege container, and define safe CI, publishing, deployment-simulation, and rollback workflows. The application uses Node's built-in modules and test runner. It does not require an application database or third-party runtime package.

## Technology and repository

- Node.js 22 or later; verified locally with Node v24.19.0.
- Native `node:http`, `node:test`, and `fetch` for the API and integration tests.
- Dockerfile based on `node:22-alpine`, GitHub Actions, GHCR, and k6 script definitions.
- Existing repository default branch is `main`; changes were started from its current baseline without deleting history or force pushing.

The API exposes `GET /`, `/health`, `/api/services`, and `/api/services/:id`. The three catalog items are library, campus transport, and IT help. There is no persistent database and no write endpoint.

## Lab 1 — Git workflow and pull requests

The original repository history has a real two-branch merge conflict exercise and a merge commit. `git log --oneline --graph --all` was run locally; abbreviated output:

```text
* 92438d3 Add Flask Redis Docker Compose application
* 689bf0d Add Docker Compose assignment to main
| * 31c652c Add Docker Compose website lab
| * b0f0fee Fix failing unit test
| * 166a013 Demonstrate failing CI test
|/
* c87b059 Add GitHub Actions CI workflow
*   1c4c79f Project status: Reviewed by both teams.
|\
| *   92fdf95 Resolve Team A and Team B merge conflict
```

The repository has one historical merged pull request found through the GitHub API: [PR #1](https://github.com/raeesimran556/campus-service/pull/1). It does not demonstrate three new PRs or all three merge strategies. This task created a local feature branch, but did not create new remote PRs. The attempt to read branch protection returned GitHub API 403 (`Resource not accessible by integration`); protection state cannot be verified or changed here. No screenshot evidence has been captured.

**Answers:** Direct commits to `main` skip review and can break the shared baseline. A merge commit keeps branch topology; squash creates one combined commit; rebase reapplies commits onto the target for a linear history. Use merge commits when branch context matters, squash for short-lived feature branches, and rebase when a clean linear sequence is desired and commits can be rewritten before merge. In the historical conflict, parallel changes touched the same status text; the conflict was resolved by choosing a coherent final value and recording a merge commit, as shown by the graph. New conflict screenshots and demonstrations are absent.

## Lab 2 — Continuous integration

The repository already has an active historical workflow (`.github/workflows/ci.yaml`) that runs tests on push and pull requests. GitHub Actions history contains both failing and successful real runs: the [red run](https://github.com/raeesimran556/campus-service/actions/runs/41232138451) is titled “Demonstrate failing CI test,” and a later [green run](https://github.com/raeesimran556/campus-service/actions/runs/42277569135) passed on main. See [all Actions](https://github.com/raeesimran556/campus-service/actions). The local feature adds `.github/workflows/ci.yml` with test matrix, lint, Docker smoke test, and k6 job. It has not run remotely because no branch push or PR exists yet.

Local tests cover the preserved starter function, valid service data, empty and non-string identifiers, unknown values, large input, health, catalog, detail lookup, invalid URL encoding, special characters in configuration, unknown routes, and unsupported methods. Results: 4 top-level tests pass, 0 fail. See `reports/test-results/local-verification.txt`.

The application was also started with `npm start`; live local requests to `/`, `/health`, `/api/services`, and `/api/services/library` succeeded. Output is saved in `reports/test-results/local-api-smoke.txt`.

**Answers:** CI is triggered by pushes to main, pull requests targeting main, and manual dispatch in the new workflow. Without `pull_request`, proposed changes do not get automatic pre-merge test runs. A workflow contains jobs; a job runs on a runner; steps are ordered actions or commands within that job.

## Lab 3 — Coverage and pipeline improvements

The project uses Node's built-in test coverage output and enforces at least 80% line coverage for `app.js`. Verified local coverage is **92.86% lines, 93.33% branches, and 85.71% functions**. The CI matrix specifies Node 22 and 24, uses npm's lockfile cache, and uploads text coverage summaries. The load test runs only after the image smoke test. A local manual mutation was detected: changing `getService` to always return null made two tests fail. The output is saved in `reports/test-results/mutation-test.txt`. Remote matrix runs, cache-hit timings, workflow artifact download, and workflow mutation evidence remain unavailable because this branch has not run on GitHub.

**Answers:** Runtime matrices catch compatibility differences. A cache reuses dependencies to save setup time; an artifact stores output for later download. Full coverage cannot prove correctness because tests can assert the wrong behavior or miss unmodeled cases. Caching impact is unmeasured; no timing claim is made.

## Lab 4 — Containers and Docker

The new Dockerfile uses the official Node Alpine image, copies only required files, runs as the non-root `node` user, exposes port 3000, and declares `/health` health checking. `.dockerignore` excludes Git history, local environments, logs, and generated files. CI contains a build and smoke-check job. **Local image build, container run, user inspection, layer-cache demonstration, and CI Docker run are not verified:** Docker CLI is present, but its Linux engine endpoint was unavailable. The existing repo has older Docker Compose exercise files.

**Answers:** An image is an immutable template; a container is a running instance. A commit SHA identifies a specific build while `latest` moves. GitHub provides `GITHUB_TOKEN` to the workflow with permissions granted to that job; a personal token is not needed for the designed publisher. A non-root process limits damage if the application is compromised.

## Lab 5 — Load testing

Five k6 scripts define baseline (8 VUs/30 seconds), staged stress, spike, soak (10 VUs/5 minutes), and CI (5 VUs/45 seconds). Each calls at least two endpoints and the scripts use a 500 ms P95 / 1% error threshold where applicable. The first GitHub CI run measured the short profile on an isolated container: 5 VUs, 45 seconds, average 0.31022 ms, P95 0.55439 ms, 13,863.73 requests/second, and 0% errors. The measurements are recorded in `reports/performance-results/ci-load-test-2026-12-07.txt` and linked in the [workflow run](https://github.com/raeesimran556/campus-service/actions/runs/47798527024). This is not the requested baseline/stress/spike/soak comparison. Local k6 and Docker were unavailable; a dedicated run of those four profiles and a before/after optimization comparison remain outstanding.

**Answers:** Baseline measures expected traffic; stress increases load to explore limits; spike jumps suddenly; soak sustains moderate load to reveal long-running issues. P95 describes the slower tail experienced by 5% of requests and is less hidden by very fast responses than an average. Production load may degrade real service for users, so tests here target an isolated local container. No bottleneck has yet been observed, therefore no performance fix is claimed.

| Scenario | Users / duration | Average | P95 | Requests/s | Errors | Result |
|---|---:|---:|---:|---:|---:|---|
| Baseline | 8 / 30s | Not measured | Not measured | Not measured | Not measured | Not run |
| Stress | 10→50 / 105s | Not measured | Not measured | Not measured | Not measured | Not run |
| Spike | 5→60 / 50s | Not measured | Not measured | Not measured | Not measured | Not run |
| Soak | 10 / 5m | Not measured | Not measured | Not measured | Not measured | Not run |
| CI short profile | 5 / 45s | 0.31022 ms | 0.55439 ms | 13,863.73 | 0.00% | Passed |
| Optimization comparison | Like-for-like | Not measured | Not measured | Not measured | Not measured | No bottleneck measured |

## Lab 6 — Secrets, environments, and deployment

The server reads `PORT` and `APP_MESSAGE` from the environment. `.env.example` contains non-secret placeholders; `.gitignore` excludes real `.env` files; Docker accepts `-e APP_MESSAGE=...`. The workflows do not print secrets and the publisher uses only the job-scoped `GITHUB_TOKEN`. No repository or environment secrets/variables were created, and no masking demonstration was run. A lightweight pattern scan over readable working files and local Git history found no common GitHub token, AWS key, or private-key header shapes; it is not a substitute for a dedicated credential scanner. Environment names are referenced by the deployment workflow, but existence and reviewer protection were not verified.

Deployment jobs are deliberately described as **simulation**. Staging and production jobs are designed to run the exact commit image and check health on isolated hosted runners. Production uses an environment gate if one is configured, but the app is not deployed to a public host. No hosting URL is configured and no real production release or rollback duration exists.

**Answers:** Secrets are masked sensitive values; variables are non-sensitive configuration; environment secrets are scoped to an environment. Continuous delivery keeps a release deployable with a deliberate production decision; continuous deployment automatically releases passing changes. The proposed workflow uses automatic staging and a production environment gate, so it is delivery-style, but the gate is not verified. If a secret is committed, revoke/rotate it immediately, remove it from active code, and assess history cleanup with the repository owner. Fork PRs are untrusted, so secrets are withheld to prevent exfiltration.

## Lab 7 — Integrated task

The campus-service catalog API is the new feature implemented on local branch `lab/ci-cd-complete`, with integration tests, coverage enforcement, container, CI, publishing, deployment simulation, and rollback workflow definitions. Additional maintainability improvements include explicit test discovery (so k6 scripts are not misinterpreted as Node tests), least-privilege permissions, immutable SHA image references, and a Docker health check. The changes have not been pushed, reviewed, merged, or exercised by GitHub Actions. No PR, published package, staging deployment, production approval, or rollback is claimed.

The AI workflow review is in [reports/AI_WORKFLOW_REVIEW.md](reports/AI_WORKFLOW_REVIEW.md). It accepts least privilege, isolated load tests, immutable image IDs, and safe workflow-run validation. Full SHA pinning and environment administration remain follow-up items.

## Caching comparison

| Run | Workflow duration | Cache result | Difference |
|---|---:|---|---:|
| Before cache | Not measured | No workflow run | Not calculable |
| After cache | Not measured | No workflow run/cache hit | Not calculable |

## AI workflow review

The full recommendation table is in `reports/AI_WORKFLOW_REVIEW.md`. Action tags are readable but mutable; pinning and dependency review remain recommended. Workflow permissions are narrow by job; privileged operations are separated from untrusted PR code; exact upstream branch, event and repository are checked before publishing/deploying. No observed GitHub run exists for these new workflows.

| AI Suggestion | Accepted or Rejected | Reason | Implementation |
|---|---|---|---|
| Limit workflow permissions | Accepted | CI does not need repository writes | Read-only CI; package write only in publisher |
| Separate publishing from PR code | Accepted | Fork code is untrusted | Publish only after a validated trusted main run |
| Use immutable image identifiers | Accepted | `latest` can change | Publish and deploy full commit SHA tag |
| Run the container as non-root | Accepted | Limits process privilege | Dockerfile uses the `node` account |
| Isolate load testing | Accepted | Avoids load on shared systems | CI job starts its own container |
| Pin actions by full SHA | Deferred | Requires a maintained update process | Follow-up before production |
| Require PR checks and review | Not verifiable | Branch protection API returned 403 | Repository administrator must configure it |
| Add a production reviewer | Not verifiable | Environment administration unavailable | Environment referenced; reviewer gate unconfirmed |
| Deploy to a public paid platform | Rejected for this run | No hosting target configured | Isolated simulation only |
| Print secrets to prove masking | Rejected | Would expose sensitive values unnecessarily | No secret values are printed |

## Pipeline architecture

```mermaid
flowchart LR
  PR[PR to main] --> CI[Node 22/24 tests, lint, coverage]
  Push[Push to main] --> CI
  CI --> DB[Docker build and health smoke test]
  DB --> K6[Isolated short k6 check]
  CI -->|successful trusted main push| GHCR[Publish latest and full SHA]
  GHCR --> STG[Staging runner health check]
  STG --> GATE[Production environment gate, if configured]
  GATE --> SIM[Production simulation only]
  DISPATCH[Manual rollback with full SHA] --> RB[Staging rollback simulation]
```

## Final reflection

This assignment began with a very small JavaScript helper and two unit tests. I retained the repository and its commit history, then turned it into a campus information API with health, catalog, and detail endpoints. The application remains intentionally small: it uses Node's built-in HTTP server and has no external service or database requirement. That makes the request and test flow easy to inspect during a viva.

The strongest verified result is local automated testing. The integration tests exercise successful responses, missing services, unsupported methods, and unusual configuration text. The final run passed all four test cases and reported 92.86% line coverage, above the 80% threshold. The built-in Node coverage feature avoided adding a runtime dependency. The Dockerfile and workflow definitions add a non-root container, health checks, a Node version matrix, and separation between pull request checks and trusted image publishing.

There are important gaps between a workflow definition and a working delivery system. Docker Desktop was not running, k6 was unavailable, and the new branch has not been pushed, so image builds, performance figures, and remote workflow results remain unverified. GitHub's connected API denied access to branch protection settings, and no hosting target or production reviewer was configured. I therefore documented deployment as a simulation and left performance results as unmeasured. The public repository history does provide earlier examples of a CI failure, successful CI, a merged PR, and a conflict resolution, but it does not satisfy every requested new demonstration.

The next practical steps are to run Docker, validate workflows on GitHub through a pull request, capture actual screenshots, set required checks and environment reviewers, and run k6 against a disposable container. Only after those checks should package publishing and deployment be described as complete. This distinction between authored configuration and observed results is essential for reliable engineering reporting.

The project also preserves the original arithmetic helper rather than silently removing a starter feature. Its tests include normal arithmetic, zero, negative, large numeric, and string inputs. The integration suite now exercises the HTTP listener itself, including invalid encoded identifiers and unsupported methods. A separate local smoke run started the command-line server and verified the root response, health endpoint, catalog size, and library detail. A pattern-based repository scan found no common credential shapes in the readable files or available Git history; the scan is intentionally described with its limited scope. These checks make the local result reproducible, while the remaining gaps require access to a live Docker engine and the repository's GitHub controls.

## Conclusion

The local Campus Service API, tests, coverage threshold, container definition, workflow configuration, report, pipeline guide, and viva notes are prepared. The verified local tests and smoke run succeed. GitHub workflow execution, screenshots, Docker and k6 measurements, repository protections, package publishing, and public hosting remain incomplete and are identified above.

## Limitations and incomplete work

- New changes remain local and uncommitted; no final documentation PR exists.
- No screenshots were captured (0 total); no fabricated images are included.
- Docker engine unavailable, so image and container tasks are unverified.
- Full baseline/stress/spike/soak tests and optimization comparison are unmeasured; only the short CI load profile has been measured.
- New GitHub workflows have not run; no new PRs or green/red checks were created.
- Branch protection, repository/environment secrets, variables, reviewer gates, credential scan, and fork test are not configured or verified.
- No GHCR package, real staging/production hosting, deployment approval, or measured rollback exists.
- Existing historical evidence is limited to repository history, one merged PR, and past workflow runs.
- The editable Word report is generated. Visual page inspection remains incomplete because the bundled LibreOffice renderer is unavailable in this environment.

## Final links

- [Repository](https://github.com/raeesimran556/campus-service)
- [Actions](https://github.com/raeesimran556/campus-service/actions)
- [Pull requests](https://github.com/raeesimran556/campus-service/pulls)
- GHCR package and deployment URLs: not available because publishing/deployment has not occurred.
