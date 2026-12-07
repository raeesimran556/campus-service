# CI/CD pipeline

## Architecture

```mermaid
flowchart LR
  PR[Pull request to main] --> CI[CI/CD Lab: Node 22 and 24 tests, lint, coverage]
  Push[Trusted main push] --> CI
  CI --> Docker[Build cached container, non-root and health checks]
  Docker --> Load[k6 short isolated load check]
  CI -. successful trusted main push .-> Publish[Publish immutable SHA and latest to GHCR]
  Publish --> Stage[Staging environment: runner container health check]
  Stage --> Approval[Production environment approval if configured]
  Approval --> Prod[Production simulation only]
  Publish --> Fault[Isolated unhealthy-image simulation]
  Fault --> AutoRollback[Restore prior SHA and measure recovery]
  Manual[Manual rollback dispatch with full SHA] --> Rollback[Staging image rollback simulation]
```

![Rendered pipeline architecture](reports/pipeline-architecture.svg)

## Implemented workflows

- `.github/workflows/ci.yml` (`Campus Service CI/CD Lab`) runs on push to `main`, pull requests to `main`, and manual dispatch. Matrix tests use Node 22 and 24. The job installs dependencies from the lock file, runs syntax checks and built-in Node tests, enforces 80% line coverage for `app.js`, and uploads text coverage evidence. Later jobs use BuildKit's GitHub Actions cache, verify the built image runs as a non-root UID, perform `/health` smoke testing, and run the short k6 profile against an isolated container. Workflow concurrency cancels superseded work on the same ref.
- `.github/workflows/publish.yml` listens for completed CI runs and explicitly validates success, `main`, push event, and same-repository origin before publishing. It checks out the exact upstream commit SHA and uses `GITHUB_TOKEN` with package write permission to publish `latest` and a full SHA tag.
- `.github/workflows/deploy.yml` validates the successful publishing workflow and same trusted main repository, then pulls the upstream commit SHA to run staging and production simulation containers with health checks. The production environment job is an isolated runner simulation; it does not contact or deploy to a public host.
- `.github/workflows/rollback.yml` manually accepts a full 40-character image SHA, validates it, then runs that immutable image in staging simulation and checks health. After a successful main publish, a second job intentionally marks the new image unhealthy inside the hosted runner, restores the previous SHA image, and records its health-recovery time. It fetches full Git history to resolve the previous commit. Neither job changes a public service.

## Security and operations

Workflows use read-only repository permissions unless publishing needs `packages: write`. Pull-request workflows do not receive publishing permissions or credentials. `workflow_run` privileged workflows check upstream conclusion, branch, event, and repository before acting. Secrets are not printed. Production protection requires a repository administrator to add a reviewer in environment settings; the GitHub connector available here does not expose environment administration, secrets, variables, or branch-protection writes. Do not represent an environment as approval protected until settings are inspected.

No external deployment target or production URL is configured. The staging and production jobs are runner-local demonstrations. The rollback workflow is a lab demonstration, not a production rollback system. Its first run exposed that a shallow checkout omitted the parent commit; the workflow now requests complete history before deriving the previous SHA.

## Recovery

1. Identify the previous known-good full commit SHA image tag in GHCR.
2. Dispatch `Rollback Simulation` with exactly 40 lowercase hexadecimal characters.
3. Confirm the workflow pulls the image and passes `/health`.
4. For a real deployment, configure a platform-specific deployment target and verify service health before declaring recovery complete.
