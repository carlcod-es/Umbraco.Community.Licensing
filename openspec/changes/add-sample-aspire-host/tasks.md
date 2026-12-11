# Tasks

Owners per CLAUDE.md: section 1 Architect; sections 2 and 3 worker-backend (all paths are under
`samples/**`, including `samples/README.md`); section 4 Carl. No new top-level path; no change
to the CLAUDE.md ownership table.
Validation for every worker block: `node --test samples/run-demo.test.mjs`,
`dotnet build samples/Acme.ContactForm.slnx` and
`dotnet test --solution samples/Acme.ContactForm.slnx`. Bar: prototype (design.md Bar). Test
names follow spec scenario names where a scenario is tested. Spec:
`specs/sample-demo-site/spec.md`. Records: PDR-0077, ADR-0030. The library, the site project
(`samples/Acme.ContactForm.Site`), the package project and `release.yml` are not changed by any
task.

## 1. Precondition

Depends on: none. Owner: Architect.

- [ ] 1.1 Confirm `add-sample-package` is archived and its `sample-demo-site` spec is in `openspec/specs/sample-demo-site/spec.md` (design.md Q7), and that `samples/run-demo.mjs`, `samples/README.md` ("First run") and the site's `https` launch profile still match design.md Context; record any difference as a design.md update before section 2 starts; and verify `openspec validate add-sample-aspire-host` passes

## 2. Prepare-only mode in run-demo.mjs

Depends on: 1. Owner: worker-backend. Records: PDR-0077, ADR-0030.

- [ ] 2.1 Add a `--prepare` argument to `samples/run-demo.mjs` (design.md "Preparing the site"): Node check, client install and build when needed, certificate check and warning, then exit 0 without starting the site; no argument behaves as today; an unknown argument prints a one-line usage and exits 1. Put the argument decision in an exported function, and add a header comment line naming the `--prepare` use. Verify with new `run-demo.test.mjs` tests for each of the three cases, the existing tests unchanged and passing, and by running `node samples/run-demo.mjs --prepare` on a working copy with no client bundle (client built, process exits 0, no site started) and again (no rebuild)

## 3. Aspire host

Depends on: 2. Owner: worker-backend. Records: PDR-0077, ADR-0030. The Aspire AppHost SDK
`17.0.1` is approved (ADR-0030); no other package may be added.

- [ ] 3.1 Before writing code, check the Aspire 17.0.1 names design.md relies on (`AddProject` with `launchProfileName`, endpoint `IsProxied`, `AppHostDirectory`, the endpoint names derived from the `https` profile) against the package; stop and report any difference. Then create `samples/Acme.ContactForm.AppHost` from the `aspire-apphost` template of `Aspire.ProjectTemplates` 17.0.1 in a temporary template hive, trimmed per design.md "Host project" (`Sdk="Aspire.AppHost.Sdk/17.0.1"`, net10.0, project reference to the site, no package references, one `https` launch profile, no `ASPIRE_ALLOW_UNSECURED_TRANSPORT`), and add it to `samples/Acme.ContactForm.slnx`; and verify `dotnet build samples/Acme.ContactForm.slnx` and `dotnet build samples/Acme.ContactForm.slnx -c Release` pass with no warnings, `dotnet build Umbraco.Community.Licensing.slnx` is unchanged, and `git status` shows no build output or template hive files
- [ ] 3.2 Write the host's `Program.cs` per design.md "Preparing the site" and "Running the site": run `node <AppHostDirectory>/../run-demo.mjs --prepare` synchronously with output to the terminal, exit 1 with a one-line message naming the failed step when it fails or `node` is not found; add the site with the `https` launch profile and both endpoints not proxied. Verify by starting `dotnet run --project samples/Acme.ContactForm.AppHost` from the repo root: `curl -sI http://localhost:15329/` answers 307 to `https://localhost:44365/`, `curl -sk https://localhost:44365/` returns the Home page, stopping the host with Ctrl+C stops the site (`curl` to 44365 then fails); and, with `Client/package.json` temporarily made invalid, the host exits 1 with the npm error in the terminal and no site started (restore the file afterwards) ("Site cannot be prepared")
- [ ] 3.3 Add a "Start with Aspire" section to `samples/README.md` after "First run", per design.md "Documentation and CI" and spec "Both starts documented, lead start first" (command; no extra prerequisite, no Aspire CLI or container runtime; the address to browse to; dashboard opens alongside, login link in the terminal, not needed; Ctrl+C stops both; one start at a time); leave "Prerequisites" and "First run" unchanged; and verify the documented command runs as written and the section covers every point the requirement lists
- [ ] 3.4 Confirm `.github/workflows/sample.yml` needs no change (design.md "Documentation and CI") by running its steps locally in order (`npm ci` and `npm run build` in `Client`, `node --test samples/run-demo.test.mjs`, `dotnet build samples/Acme.ContactForm.slnx -c Release`, `dotnet test --solution samples/Acme.ContactForm.slnx -c Release --no-build`); report any step that fails instead of changing the workflow; and verify the build output lists the AppHost project ("Host broken by a change") and that `.github/workflows/release.yml` does not build or pack anything under `samples/` ("Release run")

## 4. Verification by Carl

Depends on: 3. Owner: Carl (the Architect records results here).

- [ ] 4.1 On macOS, from a fresh copy of the working tree with no client bundle, run `dotnet run --project samples/Acme.ContactForm.AppHost` and verify "Host start from a clone" (Home, Contact, backoffice login with the demo administrator), "Backoffice extension present on first run" (licensing dashboard with the demo key picker) and "Stop from the terminal"; record the result here
- [ ] 4.2 Verify "Lead start still works" (`node samples/run-demo.mjs` as before) and "Reader looks for how to start" by reading `samples/README.md`; record the result here

## Workflow follow-up

- Archive `add-sample-aspire-host` after section 4 is recorded, syncing its `sample-demo-site`
  delta into `openspec/specs/sample-demo-site/spec.md`.
