# Viva preparation — Campus Service CI/CD

1. **What does the application do?** It serves a small JSON catalog of campus services.
2. **What runtime does it use?** Node.js 22 or later.
3. **Why use Node's built-in HTTP module?** It keeps this small teaching API dependency-free.
4. **What does `/health` return?** A JSON status object with HTTP 200.
5. **What does `/api/services` return?** The three service records.
6. **How do you get one service?** Send GET to `/api/services/<id>`.
7. **What happens for an unknown ID?** The API returns JSON with HTTP 404.
8. **Why is there no database?** The lab uses a fixed read-only catalog and does not need persistence.
9. **What is a unit test?** A test for a small unit such as the service lookup function.
10. **What is an integration test here?** A test that starts the HTTP server and sends real HTTP requests.
11. **How many local tests passed?** Three top-level tests passed in the verified local run.
12. **What was line coverage?** 91.11% for `app.js` in the local Node coverage report.
13. **Does 100% coverage prove no bugs?** No; tests can miss scenarios or assert incorrect expectations.
14. **Why enforce 80% coverage?** It makes a minimum test depth measurable and keeps coverage from falling too far.
15. **What triggers CI?** Pushes to main, pull requests to main, or manual dispatch in the new workflow.
16. **What is a workflow?** A GitHub Actions automation described in YAML.
17. **What is a job?** A group of steps executed on a runner.
18. **What is a step?** One action or shell command inside a job.
19. **Why test Node 22 and 24?** To detect runtime compatibility differences across supported versions.
20. **What is dependency caching?** Reusing downloaded packages to reduce setup time.
21. **What is an artifact?** A file saved by a workflow run for later inspection or download.
22. **Why are load tests separate?** They need a running app and should target an isolated instance.
23. **What is baseline testing?** Measuring response under expected, modest traffic.
24. **What is stress testing?** Increasing traffic to explore system limits.
25. **What is spike testing?** Applying a sudden jump in traffic.
26. **What is soak testing?** Keeping moderate traffic for an extended period.
27. **Why watch P95 latency?** It describes the slow tail that an average can hide.
28. **Why use Docker?** It packages the application and runtime in a repeatable image.
29. **What is the difference between image and container?** An image is a template; a container is a running instance.
30. **Why run as non-root?** A compromised process has fewer privileges.
31. **What does `.dockerignore` do?** It keeps irrelevant files, credentials, and Git data out of the build context.
32. **Why use an image SHA tag?** It points to one specific source revision and is suitable for repeatable deployment.
33. **Why also publish `latest`?** It is convenient for discovery, but it is mutable and not used for immutable release selection.
34. **How does GHCR authentication work?** A workflow can use its scoped `GITHUB_TOKEN` with package permissions.
35. **What is a GitHub secret?** An encrypted value exposed to authorized workflow contexts and masked in logs.
36. **How is a variable different?** A variable is non-sensitive configuration and is not treated as a secret.
37. **Why are fork PRs restricted?** Untrusted code must not read repository credentials.
38. **What is an environment approval?** A deployment gate requiring configured reviewer approval before the job proceeds.
39. **Is this project deployed publicly?** No; the documented jobs are isolated runner simulations.
40. **How does the rollback simulation work?** It accepts a full image SHA, runs that image, and checks `/health`.
41. **What is a merge conflict?** Git cannot automatically reconcile competing changes to the same lines.
42. **Merge versus squash versus rebase?** Merge preserves branch topology, squash combines changes, and rebase replays commits linearly.
43. **What can break branch protection?** Missing required checks or a direct push that skips required review; protection must be configured and verified in GitHub.
44. **What is not yet verified?** Remote workflow execution, Docker, k6, branch protection, GHCR publish, and hosting deployment.
45. **Why are the results reported as incomplete?** A workflow file is not evidence that a workflow ran successfully.
