# CI/CD Lab Assignment — GitHub Actions

**Student:** Raees Imran  
**Subject:** AI-Driven Software Development  
**Assignment:** CI/CD Lab Tasks — GitHub Actions  
**Project:** Campus Service  
**Preparation date:** 7 December 2026  
**Repository:** [raeesimran556/campus-service](https://github.com/raeesimran556/campus-service)

> This submission extends the selected existing repository and preserves its history, as requested. Evidence is linked to actual local reports, merged pull requests, and GitHub Actions runs. No outcome is described as a public deployment. There are no screenshots in this submission; see the screenshot limitation below.

## Introduction and objectives

Campus Service began as a small JavaScript `add(a, b)` starter project. I preserved it and its Git history, then added a read-only HTTP API for library, campus transport, and IT support information. The API uses Node's native HTTP module; it has no database and no runtime dependencies. The assignment work adds automated integration tests, lint and coverage checks, a Node version matrix, container builds, isolated load testing, image publishing, deployment simulations, and a rollback demonstration.

The goals were to make each important step observable, use least-privilege workflow permissions, run tests before building or publishing, attach artifacts to workflow runs, and report limitations honestly. The public application was not deployed to a hosting service.

## Project and technology

- Node.js (local verification: v24.19.0; CI matrix: Node 22 and 24)
- `node:http`, `node:test`, built-in coverage, `npm`, Docker, GitHub Actions, GHCR, and k6
- Endpoints: `GET /`, `GET /health`, `GET /api/services`, and `GET /api/services/:id`
- Environment configuration: `PORT` and `APP_MESSAGE`; `.env.example` contains placeholders only
- Repository: [campus-service](https://github.com/raeesimran556/campus-service), default branch `main`

## Lab 1 — Git workflow and pull requests

I kept the existing `main` baseline and did not rewrite history or force-push. The repository already contained an actual merge-conflict exercise and merge commit. I added PR #2 for the application and CI/CD implementation, merged with **squash**. PR #3 added workflow hardening and an automated rollback drill, merged with **rebase**. PR #4 fixed a shallow-history problem found during the rollback run, also merged with **rebase**. PR #5 is the final report and evidence update. Historical PR #1 used a **merge commit**. The three requested merge strategies are therefore represented by real GitHub PRs/history.

- [Historical PR #1 — merge commit](https://github.com/raeesimran556/campus-service/pull/1)
- [PR #2 — implementation, squash merged](https://github.com/raeesimran556/campus-service/pull/2)
- [PR #3 — CI hardening, rebase merged](https://github.com/raeesimran556/campus-service/pull/3)
- [PR #4 — rollback history fix, rebase merged](https://github.com/raeesimran556/campus-service/pull/4)
- [PR #5 — final report and evidence](https://github.com/raeesimran556/campus-service/pull/5)

The graph below is output from `git log --oneline --graph --all` after the implementation and workflow-fix merges. The final documentation PR follows these commits.

```text
* 7a81205 Fetch history for automatic rollback
| * 881b111 Fetch history for automatic rollback
|/
* 6129085 Harden CI builds and verify rollback simulation
| * 7847214 Harden CI builds and verify rollback simulation
|/
* 5d9574d Complete Campus Service CI/CD lab implementation
| * 038c02e Fix load test artifact permissions
| * edf165a Complete campus service CI/CD lab work
|/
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
| |\
| |/  
|/|   
* | e03dc91 Team A reviews project status
| * d770dcc Team B reviews project status
|/  
* 3d00252 Add initial project status message
* 4f36990 Add automated unit tests
* db0e03a Implement add function
* ec9b264 Initial project setup
```

The historical conflict was created when parallel review branches changed the same project-status line; a merge commit resolved it. Direct commits to `main` bypass review and can break the shared baseline. A merge commit keeps branch topology; squash combines a PR into one commit; rebase replays commits onto the target and keeps the history linear. Use a merge commit when branch context matters, squash for a short feature branch, and rebase when a linear history is desired and replaying commits is safe.

Branch protection was requested but could not be inspected or configured through the available GitHub API connection: the branch-protection read returned HTTP 403 (`Resource not accessible by integration`). A separate human reviewer was not available. Do not assume `main` has required review or checks enabled.

![Public repository page on main](screenshots/lab-01/lab01-task01-repository-readme.png)
*Figure 1.1: Actual GitHub repository page showing the main branch and committed README.*

![Merged pull request list](screenshots/lab-01/lab01-task05-merged-pull-requests.png)
*Figure 1.2: Actual GitHub page listing merged pull requests.*

## Lab 2 — Continuous integration

The repository already had `.github/workflows/ci.yaml` with older tests. The new `.github/workflows/ci.yml`, named **Campus Service CI/CD Lab**, runs on pushes to `main`, pull requests targeting `main`, and manual dispatch. The older workflow remains and is independently green; a unique new workflow name prevents it from triggering the publisher as a duplicate.

The historical repository includes an actual red run, [“Demonstrate failing CI test”](https://github.com/raeesimran556/campus-service/actions/runs/41232138451), and a later successful run [#42277569135](https://github.com/raeesimran556/campus-service/actions/runs/42277569135). The new implementation passed its PR checks, including [PR #2 run #47799360038](https://github.com/raeesimran556/campus-service/actions/runs/47799360038), [PR #3 run #47803319427](https://github.com/raeesimran556/campus-service/actions/runs/47803319427), and [PR #4 run #47804568518](https://github.com/raeesimran556/campus-service/actions/runs/47804568518). The completed main-branch full pipeline for the rollback fix is [run #47805026606](https://github.com/raeesimran556/campus-service/actions/runs/47805026606).

Local verification passed: `npm ci`, `npm run lint`, and `npm run test:coverage`; four top-level tests passed. A local server smoke check succeeded for `/`, `/health`, `/api/services`, and `/api/services/library`. Text results are in `reports/test-results/local-verification.txt` and `reports/test-results/local-api-smoke.txt`.

Pushes to `main`, pull requests to `main`, and manual dispatch trigger the new CI. Without `pull_request`, proposed code would not receive this check before merge. A workflow contains jobs; each job runs on a runner; steps are the ordered actions and commands inside a job.

![Green workflow run](screenshots/lab-02/lab02-task04-green-workflow.png)
*Figure 2.1: GitHub Actions full CI run on PR #3 with successful jobs.*

![Historical red workflow run](screenshots/lab-02/lab02-task05-red-workflow.png)
*Figure 2.2: Historical failing CI run retained in the repository's Actions history.*

## Lab 3 — Coverage and pipeline improvements

The application has an enforced **80% line-coverage minimum**. Local coverage was **92.86% lines, 93.33% branches, and 85.71% functions**. The CI matrix runs Node 22 and 24 in parallel, installs from the lockfile, checks syntax, lints, runs tests, and uploads coverage text artifacts. The Docker and load-test jobs depend on the earlier tests/build checks. Coverage artifacts were uploaded and downloadable from GitHub; the second PR run also uploaded the `load-test-results` artifact. The downloaded k6 JSON was summarized in `reports/performance-results/ci-load-test-2026-12-07.txt`.

The local mutation check temporarily changed `getService` to always return `null`. Two tests failed, detecting the defect; the original function was restored. Output: `reports/test-results/mutation-test.txt`.

![Local tests and coverage](screenshots/lab-03/lab03-task01-local-coverage.png)
*Figure 3.1: Captured local verification output with passing tests and measured coverage.*

![Node version matrix](screenshots/lab-03/lab03-task03-build-matrix.png)
*Figure 3.2: GitHub Actions matrix run for the Docker and test workflow.*

![Mutation test](screenshots/lab-03/lab03-task07-mutation-test.png)
*Figure 3.3: Actual local mutation-test output showing the injected defect was detected.*

| Run | Cache evidence | Total duration | Node 22 job | Node 24 job | Observed difference |
|---|---|---:|---:|---:|---|
| PR #2 run [47798527024](https://github.com/raeesimran556/campus-service/actions/runs/47798527024) | npm cache miss; cache saved | 125 s | 10 s | 10 s | Baseline |
| PR #2 run [47799360038](https://github.com/raeesimran556/campus-service/actions/runs/47799360038) | npm cache hit; cache about 1,088 bytes | 133 s | 8 s | 9 s | Whole workflow was 8 s slower; matrix jobs were 1–2 s shorter |

The cached npm data were tiny because this project has no runtime dependencies. The matrix-job differences are too small to claim a reliable overall speedup; total elapsed time was longer on the cache-hit run. A cache reuses downloaded dependencies/build layers to speed later work; an artifact stores output files such as coverage or performance summaries for inspection and download. Testing two runtime versions helps detect compatibility issues. Full coverage does not prove the software is bug-free because tests may miss cases or encode incorrect expectations.

## Lab 4 — Containers and Docker

The Dockerfile uses the official Node Alpine base, copies only required application files, runs under the non-root `node` account, exposes port 3000, and defines a health check. `.dockerignore` excludes Git history, environments, logs, and generated files. The CI Docker build uses BuildKit's GitHub Actions cache, starts the image, checks that its UID is not root, verifies `/health`, and cleans up the container.

The GitHub runner successfully built and smoke-tested the container. The non-root verification also passed in [PR #3 full CI](https://github.com/raeesimran556/campus-service/actions/runs/47803319427) and [main full CI](https://github.com/raeesimran556/campus-service/actions/runs/47805026606). Local Docker Desktop's Linux engine was unavailable, so local `docker ps`, `docker images`, `docker logs`, `docker exec`, and local layer-cache evidence could not be collected. A container is a running instance of an image template. A full commit-SHA tag identifies a specific image revision; `latest` is a convenience pointer that changes. `GITHUB_TOKEN` is supplied by GitHub Actions with job-scoped package permissions, so the publisher did not need a personal access token. Running as a non-root user reduces process privileges.

![GHCR publishing workflow](screenshots/lab-04/lab04-partC-published-image.png)
*Figure 4.1: Actual successful image publishing workflow run.*

The publisher authenticated with `GITHUB_TOKEN` and published `ghcr.io/raeesimran556/campus-service:latest` plus a full commit SHA tag. [Publish run #47805403151](https://github.com/raeesimran556/campus-service/actions/runs/47805403151) passed. The staging and production simulation jobs then pulled the exact SHA image and passed health checks in [deployment run #47805485244](https://github.com/raeesimran556/campus-service/actions/runs/47805485244). Package page: [Campus Service on GHCR](https://github.com/users/raeesimran556/packages/container/package/campus-service).

![Deployment simulation run](screenshots/lab-04/lab04-deployment-simulation.png)
*Figure 4.2: Successful runner-local staging and production simulation.*

## Lab 5 — Load testing

Five k6 scripts cover baseline, staged stress, spike, soak, and a short CI profile. Each relevant profile requests at least two endpoints and enforces P95 latency below 500 ms and error rate below 1%. Local k6 v2.4.0 was obtained as an official Grafana release and its archive SHA-256 was verified. The API ran natively on `127.0.0.1:3000`; because Docker Desktop's engine was unavailable, these four longer profiles are local-host measurements, not container or production capacity evidence.

| Scenario | Load | Requests | Average | P95 | Requests/s | Errors | Result |
|---|---:|---:|---:|---:|---:|---:|---|
| Baseline | 8 VUs / 30 s | 4,586 | 1.62 ms | 4.45 ms | 152.38 | 0.00% | Passed |
| Stress | ramp 10→25→50 VUs / 105 s | 850,622 | 2.41 ms | 8.68 ms | 8,101.10 | 0.00% | Passed; observed max 49 VUs |
| Spike | ramp 5→60 and down / 50 s | 402,888 | 4.13 ms | 11.34 ms | 8,057.61 | 0.00% | Passed; observed peak 60 VUs |
| Soak | 10 VUs / 5 min | 29,420 | 1.29 ms | 3.86 ms | 98.02 | 0.00% | Passed |
| CI short profile | 5 VUs / 45 s | 1,195,432 | 0.15753 ms | 0.30202 ms | 26,564.85 | 0.00% | Passed; 100% checks |

The local raw logs and JSON summaries are in `reports/performance-results/`; the summary is in `reports/performance-results/local-load-test-2026-12-07.md`. The CI artifact and run are available from [run #47799360038](https://github.com/raeesimran556/campus-service/actions/runs/47799360038). Stress and spike did not reach a breaking point at the tested levels, so I report the highest tested load rather than inventing a capacity limit.

![CI load test run](screenshots/lab-05/lab05-task06-ci-load-test.png)
*Figure 5.1: GitHub Actions run containing the isolated CI load check.*

![Baseline k6 output](screenshots/lab-05/lab05-task02-baseline-results.png)
*Figure 5.2: Actual baseline k6 command output captured from the local result log.*

![Stress k6 output](screenshots/lab-05/lab05-task03-stress-results.png)
*Figure 5.3: Actual stress k6 command output captured from the local result log.*

![Spike k6 output](screenshots/lab-05/lab05-task04-spike-results.png)
*Figure 5.4: Actual spike k6 command output captured from the local result log.*

![Soak k6 output](screenshots/lab-05/lab05-task04-soak-results.png)
*Figure 5.5: Actual soak k6 command output captured from the local result log.*

Baseline load approximates normal usage; stress load rises to explore a limit; a spike adds users suddenly; soak keeps moderate load for longer to expose gradual issues. P95 helps describe the slow tail that an average can hide. Heavy tests against production/shared systems can affect real users, so none were used here. No bottleneck was observed. I did not make an optimization or claim a before/after performance improvement; there is no valid optimization comparison because no measurable bottleneck was found.

| Optimization comparison | Before | After | Finding |
|---|---|---|---|
| Same target and profile, change to application code | Not applicable | Not applicable | No bottleneck observed; no optimization was justified or claimed |

## Lab 6 — Secrets, environments, and deployment

The app reads `PORT` and `APP_MESSAGE` from environment variables. `.env.example` uses placeholders and `.gitignore` excludes real `.env` files. Local smoke testing used the configured app and API routes. Workflows do not print secret values. The GitHub publisher uses the built-in scoped `GITHUB_TOKEN`; no repository secret or non-sensitive repository variable was created, and no disposable masking test or environment-specific secret was run. The targeted local scan found no common GitHub token prefixes, AWS access-key prefix, or private-key headers in readable working files or available local history; it is not a comprehensive secret scanner. Result: `reports/test-results/credential-scan.txt`.

The deployment workflow references `staging` and `production`; both isolated runner jobs completed successfully. No external hosting service or public staging/production URL was configured. The GitHub integration could not access environment administration or verify/configure a production reviewer gate. Therefore, production approval was **not** demonstrated, and the successful production job was a runner-local simulation, not a real release. Staging deployment is automatic in the simulation. Production deployment is an isolated job and only has a reviewer gate if a repository administrator configured one.

No secrets, environment values, reviewers, or approval prompts were exposed in screenshots because those settings could not be verified through the available account connection.

Secrets hold sensitive values and should be masked by Actions; variables are non-sensitive configuration. Continuous delivery keeps a release deployable with an intentional release decision; continuous deployment automatically releases passing changes. This lab's intended production gate is delivery-style, but reviewer protection is unverified. If a credential is committed, revoke and rotate it first, remove it from active code, and discuss history remediation with the repository owner. Fork pull requests are untrusted and should not receive secrets; an explicit fork-secret test was not performed.

## Lab 7 — Integrated feature, pipeline, and rollback

The campus service catalog is the final feature. PR #2 introduced the API, tests, CI, Docker and deployment workflow definitions. The pipeline hardening in PR #3 resolved a duplicate workflow-name issue, added cached Docker builds, asserted the container is non-root, and added an isolated rollback drill. PR #4 fixed the shallow checkout discovered by the first actual rollback attempt.

The actual pipeline sequence is CI matrix → lint/tests/coverage → Docker build and non-root health smoke → isolated k6 → trusted-main GHCR publish → staging health simulation → production health simulation. The production job does not contact a real host. After a successful main publish, the rollback workflow launches the new SHA-tagged image with a deliberately failing health command inside the ephemeral runner, detects it as unhealthy, starts the previous immutable SHA image, and checks its `/health` endpoint.

The first drill, [rollback run #47804288329](https://github.com/raeesimran556/campus-service/actions/runs/47804288329), failed before starting containers because the default depth-one checkout did not contain `HEAD^`. I changed the checkout to fetch full history in PR #4. The next run, [rollback run #47805485281](https://github.com/raeesimran556/campus-service/actions/runs/47805485281), succeeded: the simulated release was detected as `unhealthy`; image `61290853a546e1d1adf9e40715a7afba8291cfa6` was restored; `/health` returned `{"status":"ok"}`; measured recovery was **12 seconds**. The `rollback-simulation` artifact (ID `16052839259`) contains the concise result. The drill affects only disposable GitHub-hosted runner containers.

A plain-text index of the important Actions runs and artifact IDs is in `reports/test-results/action-evidence.txt`.

![Successful rollback run](screenshots/lab-07/lab07-task04-successful-rollback.png)
*Figure 7.1: Actual successful GitHub Actions rollback simulation run.*

![AI workflow review](screenshots/lab-07/lab07-task03-ai-workflow-review.png)
*Figure 7.2: Repository's actual AI workflow review page.*

| Improvement | Why | Evidence |
|---|---|---|
| Unique full-CI workflow name | Avoid letting the legacy starter workflow trigger duplicate publishing | CI and publish event histories; publisher now listens only for `Campus Service CI/CD Lab` |
| BuildKit cache and non-root assertion | Reuse Docker layers and verify least privilege | PR #3 CI run #47803319427 |
| Full Git checkout for rollback | Make the prior SHA available to the rollback job | PR #4 and successful rollback run #47805485281 |

## AI workflow review

| Suggestion | Decision | Reason and evidence |
|---|---|---|
| Limit GitHub permissions | Accepted | CI is read-only; only publishing gets package write permission |
| Keep privileged publishing separate from PR code | Accepted | Publisher requires trusted successful main push from the same repository |
| Deploy exact immutable image | Accepted | Main deployment pulls the full source SHA tag |
| Run as non-root and health-check | Accepted | Dockerfile and successful CI container job verify UID and `/health` |
| Isolate performance testing | Accepted | CI tests a disposable application container; local long profiles target localhost only |
| Cache dependencies/build layers | Accepted and measured | npm cache hit did not reduce total workflow time in the two-run sample; BuildKit cache was added and exercised in CI |
| Pin all actions by full SHA | Deferred | Current files use readable version tags; pinning requires a maintained update process before production use |
| Require reviews/status checks on main | Not verifiable | Branch-protection API returned 403; no administrative settings surface was available |
| Add production reviewer | Not verifiable | Environment administration unavailable; no approval was claimed |
| Publish/deploy to paid/public hosting | Not done | No target or paid service was configured or authorized |
| Print a secret to demonstrate masking | Rejected | Logging secret values is unnecessary and creates exposure risk |

An initial k6 run could not save its summary because the mounted result directory had a UID permission mismatch. The workflow was corrected to run k6 with the host user ID; the later run uploaded its JSON artifact. An early rollback attempt also showed the checkout-depth assumption was wrong; full history fixed it. These observed failures informed the workflow changes.

## Pipeline architecture

```mermaid
flowchart LR
  PR[PR to main] --> CI[Node 22 and 24: lint, tests, coverage]
  Push[Trusted main push] --> CI
  CI --> Docker[Cached image build, non-root and health checks]
  Docker --> Load[Short k6 on isolated container]
  CI -->|success on trusted main push| Publish[Publish latest and full SHA to GHCR]
  Publish --> Stage[Staging runner simulation and health check]
  Stage --> Prod[Production runner simulation; approval only if configured]
  Publish --> Fault[Simulate unhealthy release in isolated runner]
  Fault --> Rollback[Restore previous SHA image and measure recovery]
  Dispatch[Manual rollback with full image SHA] --> Rollback
```

![Rendered pipeline architecture diagram](reports/pipeline-architecture.png)
*Figure 7.3: Pipeline architecture showing validation, publishing, isolated deployment, and rollback paths.*

## Final reflection

AI helped most by turning the assignment into small changes that could be checked separately: API behavior, automated tests, CI, containers, load profiles, publishing, deployment simulation, and recovery. It also helped draft explanations and compare the workflow evidence with the assignment checklist. The actual measurements and run statuses were taken from local command output, Git history, GitHub Actions runs, and uploaded artifacts rather than assumed from the YAML.

Some early suggestions were incomplete. A first k6 workflow could not save its summary file because the container wrote it with a different user ID; the later run fixed that and uploaded the artifact. The first automated rollback design assumed a shallow checkout contained the parent commit. The real run proved that assumption false: the job failed before starting containers. Fetching complete history fixed the issue, and the next run restored the prior image with a 12-second health recovery. A duplicate workflow name also caused unnecessary publish triggers, so the full CI received its own name.

I would read every workflow permission, `workflow_run` condition, image tag, environment rule, and rollback command line by line before using a real production system. A correct-looking YAML file does not prove the workflow is safe; it needs a real run and inspection of the result. The test matrix, artifacts, coverage threshold, immutable image tags, and isolated container checks showed how CI can turn assumptions into evidence. The local load tests also showed why results need a clearly stated target: these measurements were from a native Node process on this computer, not Docker or production.

I learned that a container image and a running container serve different roles, that tests and coverage reduce risk without proving perfection, and that caches can help one job while leaving total elapsed time unchanged. I also learned that environment names alone do not create an approval policy. Here, the production simulation passed, but no external host or reviewer gate was verified. The remaining gaps are administrative controls, a real deployment target, secret-masking/fork demonstrations, local Docker commands, and screenshots. I would personalize this reflection before submission so it represents my own understanding accurately.

## Limitations and evidence inventory

- **Screenshots captured: 16.** The screenshots are actual captures of public GitHub pages and local test/load output files. They are embedded in the sections above and saved under `screenshots/lab-01` through `screenshots/lab-07`. Historic branch-protection, failed-PR-block, merge-conflict-in-progress, settings, approval-prompt, and local Docker command states were not available for capture. No screenshot is fabricated.
- Local Docker engine was unavailable, so local container commands and layer-cache screenshots were not possible. The GitHub runner did build and verify the image.
- Branch protection and required-review settings could not be read or changed because the GitHub API integration returned 403. Reviewer environment protection is likewise not verified.
- No repository/environment secret, non-sensitive variable, disposable masking test, or explicit fork PR secret test was created.
- Deployment and rollback used isolated GitHub-hosted runners only. There is no public staging or production URL.
- The k6 stress/spike tests did not find a breaking point and no optimization was warranted; no fabricated before/after comparison is presented.
- Action references use version tags rather than full commit-SHA pins. Some actions emitted Node 20 deprecation notices on the current runner image.
- The Word report is editable and structurally checked, but page-by-page visual inspection was unavailable because LibreOffice was not installed in the environment.

## Final links

- Repository: [https://github.com/raeesimran556/campus-service](https://github.com/raeesimran556/campus-service)
- Actions: [https://github.com/raeesimran556/campus-service/actions](https://github.com/raeesimran556/campus-service/actions)
- Pull requests: [https://github.com/raeesimran556/campus-service/pulls](https://github.com/raeesimran556/campus-service/pulls)
- GHCR package: [Campus Service container package](https://github.com/users/raeesimran556/packages/container/package/campus-service)
- Staging URL: none (runner simulation)
- Production URL: none (runner simulation)
