# Workflow review

| AI Suggestion | Accepted or Rejected | Reason | Implementation |
|---|---|---|---|
| Limit repository permissions on CI jobs | Accepted | Tests and image builds do not need write access | CI uses `contents: read`; publishing elevates only `packages: write` |
| Separate trusted image publishing from pull request CI | Accepted | Fork PRs must not receive publishing permissions | `publish.yml` uses `workflow_run` and checks success, main, push event, and same repository |
| Bind deployment to the verified commit | Accepted | A mutable `latest` tag can point elsewhere | Publish and deployment use the upstream full SHA |
| Add a non-root container user and health check | Accepted | Limits process privilege and gives Docker a health signal | Dockerfile uses official Node image's `node` account and `/health` check |
| Keep the CI app isolated for performance checks | Accepted | Prevents load from reaching shared or public services | CI starts and cleans up its own container before short k6 test |
| Pin every third-party action by full commit SHA | Deferred | Full hashes need maintained update automation and this assignment's starter workflow uses version tags; tags are readable but movable | Workflows currently use version tags. Replace them with audited full SHAs before production use |
| Configure a required PR status check and branch protection | Not verifiable here | GitHub API returned 403 for branch protection; no settings-write surface is available | Documented as a manual repository-admin action; do not claim it is enabled |
| Add production reviewer gate | Not verifiable here | Environment administration is not available through the connected GitHub API | `production` environment is referenced by workflow; reviewer rule must be set and verified in GitHub settings |
| Add a public production deployment | Rejected for this lab run | No hosting account, deployment target, or URL was configured; no paid service is authorized | Clearly labelled isolated runner simulation |
| Print an environment secret to prove masking | Rejected | Logging secrets is unnecessary and risks leakage | No real or demo secret is printed; secret workflow evidence remains incomplete |
| Test a public deployment under load | Rejected | No permission to put load on a shared service | k6 targets only the workflow's disposable container |

## Limits of review

This is a source review of the four workflow files. They have not yet run on GitHub because the branch has not been pushed. Docker, k6, and runner behavior therefore remain unverified. The workflow files should receive a GitHub Actions validation run and environment settings review before describing the pipeline as operational.
