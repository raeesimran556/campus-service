# Viva preparation — Campus Service CI/CD

1. **What does the application do?** It serves a small JSON catalog of campus services.
2. **What runtime does it use?** Node.js; CI checks versions 22 and 24.
3. **Why use Node's built-in HTTP module?** It keeps this teaching API dependency-free.
4. **What does `/health` return?** A JSON status with HTTP 200 when the app is running.
5. **What does `/api/services` return?** The library, campus transport, and IT help records.
6. **How do you get one service?** Send GET to `/api/services/<id>`.
7. **What happens for an unknown ID?** The API returns JSON with HTTP 404.
8. **Why is there no database?** The catalog is fixed and read-only in this lab.
9. **How many local tests passed?** Four top-level tests passed in the final local verification.
10. **What was local coverage?** 92.86% lines, 93.33% branches, and 85.71% functions.
11. **Why enforce an 80% line threshold?** It sets a measurable minimum for the app's tests.
12. **Does 100% coverage prove no bugs?** No; tests can miss cases or assert incorrect behavior.
13. **What triggers the full CI workflow?** Push to main, pull request to main, or manual dispatch.
14. **What happens if `pull_request` is removed?** Proposed changes lose automatic pre-merge checks.
15. **What is a workflow?** A GitHub Actions automation described in YAML.
16. **What is a job?** A set of steps that runs on a runner.
17. **What is a step?** One action or shell command within a job.
18. **Why test Node 22 and 24?** To catch runtime compatibility issues.
19. **What is dependency caching?** Reuse of downloaded packages to avoid fetching them again.
20. **What is an artifact?** A file saved by a workflow for later inspection or download.
21. **What was the npm cache result?** A hit occurred, but the total sample workflow was 8 seconds longer; no speedup is claimed.
22. **Why separate load tests from unit tests?** They need a running isolated application and have different thresholds.
23. **What is baseline testing?** Measuring expected modest traffic.
24. **What is stress testing?** Gradually increasing traffic to explore limits.
25. **What is spike testing?** A sudden jump in traffic.
26. **What is soak testing?** Sustained moderate traffic for several minutes.
27. **Why watch P95 latency?** It describes the slower tail that an average can hide.
28. **What did the local stress run show?** It passed through the tested ramp with no breaking point observed.
29. **Why didn't you optimize the app?** No bottleneck was measured, so a before/after benefit would be invented.
30. **What is the difference between an image and a container?** An image is a template; a container is a running instance.
31. **Why use a commit SHA image tag?** It identifies a specific source revision and can be redeployed consistently.
32. **Why also publish `latest`?** It is convenient for discovery but mutable.
33. **Where does the publishing token come from?** GitHub supplies a scoped `GITHUB_TOKEN` to the workflow.
34. **Was a personal access token needed for GHCR?** No.
35. **Why run a container as non-root?** A compromised process gets fewer privileges.
36. **What is a GitHub secret?** Encrypted sensitive data available only to authorized workflow contexts.
37. **How is a variable different?** A variable is non-sensitive configuration.
38. **Why restrict fork PR secrets?** Untrusted code must not be able to exfiltrate credentials.
39. **Was secret masking demonstrated?** No disposable secret was configured; no secret is printed in the logs.
40. **Is the project deployed publicly?** No; staging and production are isolated runner simulations.
41. **Did the production reviewer gate run?** It is not verified; environment administration was unavailable.
42. **How does the automatic rollback demonstration work?** It simulates an unhealthy new image, restores the previous SHA image, and checks `/health`.
43. **What was rollback recovery time?** 12 seconds on the successful isolated run.
44. **Why did the first rollback attempt fail?** Checkout depth one did not include `HEAD^`; fetching full history fixed it.
45. **What are the three merge strategies?** Merge commit preserves branch topology, squash combines a PR, and rebase replays commits linearly.
46. **Were all three strategies used?** Yes: historical PR #1 merge commit, PR #2 squash, and PR #3 rebase.
47. **What is a merge conflict?** Git cannot automatically reconcile competing edits to the same lines.
48. **What is still unverified?** Branch protection, production approval settings, secret/fork demonstrations, public hosting, local Docker commands, and screenshots.
49. **Why report limitations clearly?** A workflow file is not evidence that the workflow or administrative settings succeeded.
50. **What did you learn from the actual runs?** Testing workflow assumptions matters: the k6 permissions and shallow-checkout issues only became clear in real runs.
