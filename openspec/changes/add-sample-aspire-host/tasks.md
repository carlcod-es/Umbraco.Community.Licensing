# Tasks

Owners per CLAUDE.md: section 1 Architect; sections 2 and 3 worker-backend (paths under
`samples/**`, including `samples/README.md`, and `.github/workflows/sample.yml`, assigned in the
brief), except task 3.3 (Architect, `docs/development.md`) and the client part of task 3.5
(worker-frontend); section 4 Carl. No new top-level
path; no change to the CLAUDE.md ownership table.
Validation for every worker block: `dotnet build samples/Acme.ContactForm.slnx` and
`dotnet test --solution samples/Acme.ContactForm.slnx`. Bar: prototype (design.md Bar). Spec:
`specs/sample-demo-site/spec.md`. Records: PDR-0078, ADR-0031. The library, `release.yml` and
the code of the site (`samples/Acme.ContactForm.Site`) and package projects are not changed by
any task; tasks 3.5 and 3.6 change package references only.

Revised 2026-12-12 (Q9): the first plan's section 2 (a `--prepare` mode in `run-demo.mjs`) and
its host code are dropped; `run-demo.mjs` is retired in section 3.

## 1. Precondition

Depends on: none. Owner: Architect.

- [x] 1.1 Confirm `add-sample-package` is archived and its `sample-demo-site` spec is in `openspec/specs/sample-demo-site/spec.md` (design.md Q7), and that `samples/run-demo.mjs`, `samples/README.md` ("First run") and the site's `https` launch profile still match design.md Context; record any difference as a design.md update before section 2 starts; and verify `openspec validate add-sample-aspire-host` passes

## 2. Aspire host

Depends on: 1. Owner: worker-backend. Records: PDR-0078, ADR-0031. Approved packages (ADR-0031):
`Aspire.Hosting.AppHost`, `Aspire.Hosting.Dotnet`, `Aspire.Hosting.JavaScript`, all `17.0.1` (updated to `17.0.2` by task 3.5; `YamlDotNet` added by task 3.6); no
other package may be added.

- [x] 2.1 Create `samples/Acme.ContactForm.AppHost` from the `aspire-apphost` template of `Aspire.ProjectTemplates` 17.0.1 in a temporary template hive, trimmed per design.md "Host project" (`Sdk="Microsoft.NET.Sdk"`, net10.0, `PackageReference` `Aspire.Hosting.AppHost` and `Aspire.Hosting.Dotnet` 17.0.1, no project reference to the site, one `https` launch profile, no `ASPIRE_ALLOW_UNSECURED_TRANSPORT`), and add it to `samples/Acme.ContactForm.slnx`; and verify `dotnet build samples/Acme.ContactForm.slnx` and `dotnet build samples/Acme.ContactForm.slnx -c Release` pass with no warnings, `dotnet build Umbraco.Community.Licensing.slnx` is unchanged, and `git status` shows no build output or template hive files
- [x] 2.2 Before writing code, check the 17.0.1 names in design.md "Building the client" and Risks (`AddJavaScriptApp` path resolution and run script, `WithNpm` `installCommand`, `WaitForCompletion` on the client, the build script's exit treated as completion) against the packages; stop and report any difference. Then add `PackageReference` `Aspire.Hosting.JavaScript` 17.0.1 and write `AppHost.cs` per design.md "Pre-checks", "Building the client" and "Running the site", and add `aspire.config.json` as the CLI writes it. Verify by starting `dotnet run --project samples/Acme.ContactForm.AppHost` from the repo root with no `Client/node_modules` and no client bundle: `npm ci` and the build run, then the site starts; `curl -sI http://localhost:15329/` answers 307 to `https://localhost:44365/`; `curl -sk https://localhost:44365/` returns the Home page; the bundle exists; SIGINT to the process group stops the host and the site ("Stop from the terminal"); with `Client/package.json` temporarily invalid, the client is failed in the host's output or dashboard and the site is not started ("Client cannot be built"; restore the file); with a fake `node` reporting v20.0.0 first on PATH, the host exits 1 with the Node message ("Node too old"); with the certificate check temporarily made to fail (local edit, reverted), the warning shows in the terminal or dashboard and the site starts ("Certificate not trusted"); `ContactForm__Demo__Enabled=false` set in the terminal reaches the site (no picker), or stop and report; record the time of a second start; and `git status` is clean apart from the block's files

## 3. Retire run-demo.mjs, documentation and CI

Depends on: 2. Owners: worker-backend (3.1, 3.2, 3.4 to 3.7), worker-frontend (3.5, client), Architect (3.3, records in 3.5 to 3.7).

- [x] 3.1 Delete `samples/run-demo.mjs` and `samples/run-demo.test.mjs`, and remove the "Demo runner tests" step from `.github/workflows/sample.yml` (design.md "Retiring `run-demo.mjs`"); and verify `grep -rn "run-demo" samples .github` finds only `samples/README.md` (rewritten in 3.2), and `sample.yml` is otherwise unchanged
- [x] 3.2 Rewrite `samples/README.md` for the host start per design.md "Retiring `run-demo.mjs`" and spec "Host start documented": "First run" gives the command and every point the requirement lists; the certificate section says the start may create and trust the certificate itself, asking on Windows and macOS but not on Linux, that trusting it by hand first avoids the prompt, and that the fallback warning is in the `site` log in the dashboard (Q13); the certificate section, "Client/" and the demo-setting paragraph no longer mention `run-demo.mjs`; and verify the documented commands run as written, `grep -n "run-demo" samples/README.md` finds nothing, and the section covers every point in "Host start documented"
- [x] 3.3 (Architect) Update the sample section of `docs/development.md` (prerequisites, "Run the demo site", "Build and test, as CI does", "Regenerate the backoffice API client") for the host start, including that the start may trust the certificate itself (Q13); and verify `grep -rn "run-demo" docs/development.md` finds nothing
- [x] 3.4 Run the steps of `.github/workflows/sample.yml` locally in order (`npm ci` and `npm run build` in `Client`, `dotnet build samples/Acme.ContactForm.slnx -c Release`, `dotnet test --solution samples/Acme.ContactForm.slnx -c Release --no-build`); report any step that fails instead of changing the workflow; and verify the build output lists the AppHost project ("Host broken by a change") and that `.github/workflows/release.yml` does not build or pack anything under `samples/` ("Release run")
- [x] 3.5 Update the sample to the latest versions on its current lines (Carl, 2026-12-23): `Aspire.Hosting.*` 17.0.2, `Umbraco.Cms.*` 17.9.0 (worker-backend), `@umbraco-cms/backoffice` `~17.9.0` and its lockfile (worker-frontend), and ADR-0026 and ADR-0031 (Architect); and verify the client `npm ci` and `npm run build`, the Release build and the sample tests pass, and an observed host start serves Home, Contact and `/umbraco` and stops on SIGINT (ADR-0031 Consequences)
- [x] 3.6 Add direct references that lift vulnerable transitive packages (Carl, 2026-12-23): `YamlDotNet` 18.1.2 in the host, `Microsoft.Bcl.Cryptography` 10.0.16 in the package project, `Microsoft.Extensions.Identity.Core` 10.0.16 in the tests (worker-backend), recorded in ADR-0026 and ADR-0031 with when to remove them (Architect); and verify the Release build has no warnings, the sample tests pass, `dotnet list samples/Acme.ContactForm.slnx package --vulnerable --include-transitive` reports none, and an observed host start serves Home, Contact and `/umbraco` and stops on SIGINT
- [x] 3.7 List `src/Umbraco.Community.Licensing` in `samples/Acme.ContactForm.slnx` (worker-backend), so the sample's Release build builds the library in Release (ADR-0026; supervisor triage 2026-12-23, minor), and say why in ADR-0026 (Architect); and verify `dotnet build samples/Acme.ContactForm.slnx -c Release` writes the library to `bin/Release/net10.0` with no warnings, and the sample tests pass

## 4. Verification by Carl

Depends on: 3. Owner: Carl (the Architect records results here).

- [ ] 4.1 On macOS, from a fresh copy of the working tree without its ignored files (no `Client/node_modules`, client bundle, `umbraco/Data` or `appsettings.Local.json`), run `dotnet run --project samples/Acme.ContactForm.AppHost` and verify "Reader follows the first-run instructions", "Backoffice extension present on first run", the main spec's "First run" (Home, Contact, backoffice login with the demo administrator) and "Stop from the terminal"; record the result here
- [ ] 4.2 Under the host start, run `add-sample-package` checks 10.3 to 10.6 (`openspec/changes/archive/2026-12-11-add-sample-package/tasks.md`, section 10), reading "restart the site" as stopping and starting the host; record the results here
- [ ] 4.3 Push the branch, open a pull request to `main` (the workflow runs only for pull requests to `main` and pushes to `main`), and confirm `.github/workflows/sample.yml` passes on Ubuntu, where the build fetches Aspire's tooling ("First host start on a machine without the host's tooling", build part; "Host broken by a change"); record the result here
- [ ] 4.4 Verify "Reader looks for how to start" by reading `samples/README.md`; record the result here

## Workflow follow-up

- Archive `add-sample-aspire-host` after section 4 is recorded, syncing its `sample-demo-site`
  delta into `openspec/specs/sample-demo-site/spec.md`.
