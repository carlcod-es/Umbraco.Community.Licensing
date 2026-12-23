# Follow-ups: add-sample-aspire-host

Minors and nits from review, per CLAUDE.md "Review".

| Source | Severity | Finding | Fix |
|---|---|---|---|
| Reviewer, block 2.1 | nit | `samples/run-demo.test.mjs`: tests cover only `parseMode`; the `main()` wiring (usage before any step, `--prepare` exit after the certificate check) is checked only by manual runs | None needed at the prototype bar; revisit if `main()` is refactored into testable steps |
| Supervisor, sections 1–2 | nit | `samples/run-demo.mjs` `certFailureMessage`: under `--prepare` the warning ends "Starting the site anyway." then "Preparation done; not starting the site." | Optional: reword neutrally ("Continuing anyway.") or pass the mode in |
| Reviewer, block 3.1 | nit | design.md "Preparing the site" and tasks.md 3.2 say the host's `Program.cs`; the 17.0.1 template file is `samples/Acme.ContactForm.AppHost/AppHost.cs` | Align wording in the next opsx:update (3.2 brief uses AppHost.cs) |
| Reviewer, block 3.1 | nit | `samples/Acme.ContactForm.AppHost/Properties/launchSettings.json`: `launchBrowser: true` and fixed dashboard ports are template output | None; dashboard opening alongside matches PDR-0077 |
| Reviewer, block 3.1 | nit | `samples/run-demo.mjs` `isEntryPoint`: any `realpathSync` error returns false, so the script would exit 0 silently | Unlikely; accept at the prototype bar |
| Reviewer, block 3.1 | nit | The real-path entry guard has no unit test (`isEntryPoint` not exported) | Optional: export and test it with a temp symlink |

Out-of-scope findings (CLAUDE.md "Out-of-scope findings"):

- Supervisor, sections 1–2, rated **minor**: `samples/run-demo.mjs` entry guard compares `import.meta.url` with `process.argv[1]` unresolved, so a symlinked or differently-cased path skips `main()` and exits 0; the host would then start the site unprepared. Folded into section 3 block 3.1 (worker-backend), as part of 2.1's prepare contract.

2026-12-12 (design.md Q9): `run-demo.mjs` is retired, so the follow-ups above on `run-demo.mjs`, `run-demo.test.mjs`, `certFailureMessage`, `isEntryPoint` and the entry guard lapse with it. The `Program.cs`/`AppHost.cs` wording nit is fixed in the rewritten design.md and tasks.md.

From the 2026-12-16 run:

| Source | Severity | Finding | Fix |
|---|---|---|---|
| Reviewer, block 2.2 | minor | `samples/Acme.ContactForm.AppHost/AppHost.cs` `Run`: reads stdout to the end, then stderr; a child that fills the stderr pipe first would block. Negligible for the two commands it runs | Drop the stderr redirect or read it asynchronously |
| Reviewer, block 2.2 | nit | `AppHost.cs`: the comment "Pre-checks run before the app model is built. Both start a process directly" sits above the Node check only | Reword |
| Architect, block 2.2 | nit | `AppHost.cs`: `using Aspire.Hosting.ApplicationModel;` repeats an implicit global using (CS8933) | Remove it |
| Supervisor, section 2 | minor | `AppHost.cs` `certificateWarning`: logged only when `site` starts, so a failed client build hides it; design.md "Pre-checks" says write it and also log it | Also write it to stderr, or align design.md; settle with the certificate decision below |

Out-of-scope finding, supervisor, section 2, rated **not minor** (2026-12-16), decided by Carl the same day (accept and document, design.md Q13): the Aspire CLI creates and trusts the development certificate before the host's own check runs (OS prompt on macOS and Windows, no prompt on Linux; from the Aspire 17.0.1 source, not observed on an untrusted machine). PDR-0078 "Pre-checks kept", the spec scenario "Certificate not trusted" and ADR-0031 do not account for it. Records, spec and tasks 3.2 and 3.3 updated. The supervisor's minor on where the warning is written is settled by aligning design.md "Pre-checks".

Section 3 (2026-12-16): the three block 2.2 items in `AppHost.cs` (pipe reads, comment, redundant using) are fixed. Reviewer nits: the split inline code in `docs/development.md` is fixed; the README claims on `ContactForm__Demo__Enabled` and the Debug build through the host were observed in 2.2 (signed in, `demo/entries` 200 and 404) and 3.2 (site process in `bin/Debug`).

| Source | Severity | Finding | Fix |
|---|---|---|---|
| Reviewer, section 3 | nit | `docs/feature-requests.md` FR-29 body still says `run-demo.mjs` is not retired; the FR-29 status row says it is | None needed: the body is the original request, the status row is current |

Supervisor, section 3 (APPROVED, 2026-12-16): two minors and three nits, all fixed. Task 4.3 and design.md now say a pull request to `main` (the workflow does not run on a branch push); the site-only start is removed from the API client steps in `samples/README.md`, `docs/development.md` and design.md; wording in design.md "Pre-checks" and `docs/development.md` aligned. Task 4.1 names the ignored files a fresh copy must leave out.

From the 2026-12-23 run (tasks 3.5 to 3.7): reviewer wording findings in proposal.md, design.md, tasks.md, ADR-0026 and ADR-0031 are fixed. Out-of-scope finding, worker-backend, rated **minor** by the supervisor: the sample's Release build compiled the library in Debug; fixed by task 3.7.

| Source | Severity | Finding | Fix |
|---|---|---|---|
| Architect and reviewer, block 3.5; triaged by the supervisor, section 3 | minor | `npm audit` in `samples/Acme.ContactForm/Client`: 9 findings (4 critical, 3 high, 1 moderate, 1 low), all in development dependencies (`npm audit --omit=dev` reports none), through `@umbraco-cms/backoffice` and `@hey-api/openapi-ts`; the version update did not cause them | None now: no upstream release fixes them, and `npm audit fix` does not clear `dompurify`. Exposure is low: `generate-client` does not reach `cross-spawn`, its input is the local site, and the built bundle does not include `dompurify`. Re-check at the next `@umbraco-cms/backoffice` or `@hey-api/openapi-ts` update |
| Reviewer, block 3.5 | nit | `xunit.v3` is pinned at 4.0.1 in `samples/Acme.ContactForm.Tests`; 4.0.4 is out | Update with the next version change |

Supervisor, section 3 with tasks 3.5 to 3.7: APPROVED, 2026-12-23. One nit (the `npm audit` row above) fixed.
