# AI workflow review

This review was updated after the workflows ran on GitHub. It records observed issues and changes alongside items that remain unverified.

| Suggestion | Decision | Evidence and reasoning |
|---|---|---|
| Limit workflow permissions | Accepted | CI uses read access; the publisher receives package write access only. |
| Do not publish untrusted PR code | Accepted | `publish.yml` requires the full CI workflow to succeed for a trusted `main` push from this repository. |
| Deploy an immutable commit image | Accepted | Deploy jobs pull the full SHA image tag, not the mutable `latest` tag. |
| Run the container as non-root and health-check it | Accepted | CI checks the container UID and `/health`; the Docker job passed in PR #3 and later main runs. |
| Isolate load tests | Accepted | CI k6 points to a disposable container; longer profiles targeted the local API only. |
| Cache dependencies and Docker layers | Accepted | npm cache hit was observed. Total elapsed time increased in the two-run sample, so no overall speed gain is claimed. BuildKit cache is configured for Docker jobs. |
| Give the full workflow a unique name | Accepted after observed duplicate triggers | The legacy workflow and new workflow initially shared a name, which produced redundant publisher triggers. `Campus Service CI/CD Lab` is now unique; publisher listens only for that name. |
| Ensure k6 can write the results artifact | Accepted after first run exposed a UID mismatch | The container now runs with the runner user's UID/GID. The follow-up CI run uploaded the summary artifact. |
| Fetch full Git history for rollback | Accepted after first rollback run failed | With depth one, `HEAD^` was unavailable. `fetch-depth: 0` fixed the problem; the next rollback run restored the previous image and passed health in 12 seconds. |
| Pin every action to a full commit SHA | Deferred | Files use readable version tags. Audit and update action hashes before production use; this repo has no automated pin updater configured. |
| Require PR checks and reviews on main | Not verifiable here | Branch protection API returned HTTP 403. No administrative write/read surface was available. |
| Require a production reviewer | Not verifiable here | Deployment references the `production` environment, but environment protection settings could not be inspected. No approval is claimed. |
| Deploy to public/paid hosting | Not done | No target was configured, and paid hosting was not authorized. All deploys are explicitly runner-local simulations. |
| Print a secret to prove masking | Rejected | Printing secrets is unnecessary and increases exposure risk. No secret value appears in logs. |
| Declare a performance optimization without a measured bottleneck | Rejected | Stress and spike runs passed at the tested loads. No breaking point or bottleneck was found, so no source optimization or before/after gain is claimed. |

## Observed workflow evidence

- [PR #3 CI](https://github.com/raeesimran556/campus-service/actions/runs/47803319427): Node matrix, Docker build/smoke/non-root check, and isolated k6 all passed.
- [Main CI after rollback fix](https://github.com/raeesimran556/campus-service/actions/runs/47805026606): full matrix and dependent jobs passed.
- [Main publish](https://github.com/raeesimran556/campus-service/actions/runs/47805403151) and [deployment simulation](https://github.com/raeesimran556/campus-service/actions/runs/47805485244): published/pulled exact SHA and staging/production health checks passed.
- [First rollback attempt](https://github.com/raeesimran556/campus-service/actions/runs/47804288329): failed before containers started because checkout history was shallow.
- [Fixed rollback simulation](https://github.com/raeesimran556/campus-service/actions/runs/47805485281): unhealthy state detected, previous image restored, health recovered in 12 seconds; artifact ID `16052839259`.

## Review boundaries

Workflow success does not prove branch protection, environment reviewers, fork-secret restrictions, or public hosting. The connected GitHub API could not inspect branch protection or environment administration. The credential scan was a targeted pattern scan of readable local files and available history, not a comprehensive secret-scanning product. Local Docker commands were not available because Docker Desktop's Linux engine was unavailable.
