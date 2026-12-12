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
