## Context

See proposal.md (Why) for motivation. Current state, from `add-sample-package`:

- `samples/run-demo.mjs` (Node built-ins only) checks the Node version, runs `npm ci` in
  `Acme.ContactForm/Client` when `node_modules` is missing, runs `npm run build` when the bundle
  is missing or older than its inputs, checks the development certificate with
  `dotnet dev-certs https --check --trust` (warning only), then runs
  `dotnet run --project samples/Acme.ContactForm.Site --launch-profile https`.
  `run-demo.test.mjs` unit-tests its decisions (ADR-0029, ADR-0026).
- The site's `https` launch profile serves `https://localhost:44365` and `http://localhost:15329`
  with `ASPNETCORE_ENVIRONMENT=Development`. `Program.cs` loads the optional, gitignored
  `appsettings.Local.json` in Debug builds only, and calls `UseHttpsRedirection()`.
- `samples/Acme.ContactForm.slnx` holds the package, site and tests; `.github/workflows/sample.yml`
  builds the client, runs `run-demo.test.mjs`, then builds and tests the solution in Release.
- Constraints: cross-platform (Windows, macOS, Linux); scripts in Node; Aspire is Carl's
  constraint (FR-29); only the Aspire AppHost SDK is approved as a new dependency (Q4).

This change is applied only after `add-sample-package` is archived (Q7), so its
`sample-demo-site` spec is in `openspec/specs/` when this change's delta is synced.

## Bar

**Prototype.** The sample is never published and runs only on a developer's machine; the host
adds no licensing code. The new prepare-only mode of `run-demo.mjs` has unit tests; the host
itself is checked by the CI build and by Carl's observed start (Test strategy). No automated
end-to-end test of the host: that would need Aspire's testing package, a further dependency not
approved (Q4).

## Goals / Non-Goals

**Goals:**
- The least new code that gives a working demo from a clone: the host reuses `run-demo.mjs`'s
  client preparation rather than writing its own. Matching `run-demo.mjs` is not a goal (Q5);
  the certificate warning and the shared address come along because they cost nothing.
- The site project is not changed.

**Non-Goals:**
- Service defaults, OpenTelemetry, health checks or service discovery in the site.
- Modelling the client build as an Aspire resource (no JavaScript hosting package; Q4).
- A file-based (`apphost.cs`) host.

## Questions settled in this change

| Q | Question | Answer | Records |
|---|---|---|---|
| Q1 | How the two starts relate, and which one the README leads with | Both kept; `run-demo.mjs` stays the lead start in "First run"; the Aspire start has its own section. Retiring `run-demo.mjs` would force an Aspire-specific install on anyone who clones (Carl, 2026-12-11) | PDR-0077 |
| Q2 | The Aspire start command and any new prerequisite | `dotnet run --project samples/Acme.ContactForm.AppHost`; no new prerequisite, no Aspire CLI, no container runtime. The dashboard opens as a side effect and is not a requirement (Carl, 2026-12-11) | PDR-0077 |
| Q3 | Which checks must pass under the Aspire start | A smaller observed check: starts at the https address with the client built and the demo picker present; Ctrl+C stops the site. The `add-sample-package` checks 10.3 to 10.6 run under `run-demo.mjs` only (Carl, 2026-12-11) | PDR-0077 |
| Q4 | New dependency and project | Aspire AppHost SDK only, no hosting integration packages; new project `samples/Acme.ContactForm.AppHost`, covered by the `samples/**` ownership row (Carl, 2026-12-11) | ADR-0030 |
| Q5 | What the Aspire start must match from `run-demo.mjs` (FR-29 issue 1) | Nothing step for step: both are ways to run the demo so people can see how it works. The Aspire start must show the working demo from a clone (pages, backoffice login, dashboard, demo picker) and say what failed when it cannot prepare the site (Carl, 2026-12-11) | PDR-0077 |
| Q6 | Operating systems (FR-29 issue 4) | Windows, macOS and Linux, as for the rest of the sample; no OS-specific code in the host (project constraint) | PDR-0077, ADR-0030 |
| Q7 | When the change is applied | Proposed now; applied after `add-sample-package` is archived (Carl, 2026-12-11) | none |

## Decisions

### Host project (ADR-0030)

- `samples/Acme.ContactForm.AppHost/Acme.ContactForm.AppHost.csproj` with
  `Sdk="Aspire.AppHost.Sdk/17.0.1"` (current stable on 2026-12-11; pinned exactly, net10.0),
  a project reference to `Acme.ContactForm.Site`, and no `PackageReference`. Added to
  `samples/Acme.ContactForm.slnx`. Inherits `samples/Directory.Build.props` (not packable;
  warnings as errors with the NU190x advisory exception).
- Scaffolded from the `aspire-apphost` template of `Aspire.ProjectTemplates` 17.0.1 installed in
  a temporary template hive (as `add-sample-package` task 2.2 did for Umbraco), then trimmed.
  Its own `Properties/launchSettings.json` keeps only an `https` profile for the dashboard; no
  `ASPIRE_ALLOW_UNSECURED_TRANSPORT`.
- Alternatives (ADR-0030): a file-based `apphost.cs` (cannot be in the `.slnx`, so CI would
  not build it without a new step); `aspire run` as the documented command (needs the Aspire
  CLI, rejected in Q2).

### Preparing the site: reuse `run-demo.mjs` (ADR-0030)

- `run-demo.mjs` gains a `--prepare` argument: run every step up to and including the
  certificate check, then exit 0 instead of starting the site. With no argument it behaves as
  today. The argument decision is an exported, unit-tested function.
- The host's `Program.cs` runs `node <samples>/run-demo.mjs --prepare` synchronously (path from
  `builder.AppHostDirectory`), with its output going to the host's terminal, before it builds
  the app model. A non-zero exit, or `node` not found, stops the host with exit code 1 and a
  one-line message naming the failed step; the site is not started.
- Why: a fresh clone has no client bundle, and without it the dashboard and picker are missing;
  `run-demo.mjs` already has a tested "build when needed" rule and handles `npm` on Windows, so
  reusing it is less code than any alternative. Failures appear in the terminal the person is
  watching (spec "Site cannot be prepared"). The certificate check comes with it.
- Alternatives (ADR-0030): an Aspire executable resource with `WaitForCompletion` (output only
  in the dashboard; the warning is missed; Windows `npm.cmd` handling to repeat); the JavaScript
  hosting package (not approved, Q4; models a dev server, not a one-off build); an MSBuild
  target in the host project (runs at build time, so also in CI and on every IDE build; needs
  Node during every build).

### Running the site (ADR-0030)

- `AddProject<Projects.Acme_ContactForm_Site>("site", launchProfileName: "https")`, so the
  environment variables and URLs come from the same profile `run-demo.mjs` uses.
- Both endpoints from the profile (`https` 44365, `http` 15329) set to not proxied, so the site
  itself listens on the ports the README already uses (including its Swagger steps). Not
  required by the spec; chosen because it is one line and keeps every documented address valid.
  With proxying the site would listen on random ports behind Aspire's proxy, and
  `UseHttpsRedirection()` would send the plain address to the internal https port.
- Whatever configuration and working directory Aspire uses for the site is accepted (Q5); with
  `dotnet run` these are expected to be Debug and the site project folder, as under
  `run-demo.mjs`, but the spec does not require it.
- No change to the site project: Aspire's injected telemetry variables are ignored by a site
  that does not configure OpenTelemetry.

### Documentation and CI

- `samples/README.md`: "Prerequisites" and "First run" unchanged; a new section "Start with
  Aspire" after "First run": the command, no extra prerequisite, the address to browse to, that
  the Aspire dashboard opens alongside (its login link is printed in the terminal) and is not
  needed, Ctrl+C stops both, and only one start at a time (same ports).
- `.github/workflows/sample.yml`: no change expected. The existing
  `dotnet build samples/Acme.ContactForm.slnx -c Release` builds the host; the workflow's path
  filter already covers `samples/**`. A worker confirms this by a CI-equivalent local run.

## Test strategy

Prototype bar (Bar).

| Level | What | How |
|---|---|---|
| Unit | Argument decision: no argument starts the site; `--prepare` prepares only; an unknown argument is refused with a usage line | `node --test samples/run-demo.test.mjs` |
| Build | Host builds with warnings as errors in Debug and Release; sample solution and tests unchanged otherwise; root solution unchanged | `dotnet build samples/Acme.ContactForm.slnx` (and `-c Release`); `dotnet build Umbraco.Community.Licensing.slnx`; CI `sample.yml` |
| Observed | Host start on macOS from a fresh copy of the working tree with no client bundle: Home and Contact pages, backoffice login, licensing dashboard and demo picker, Ctrl+C stops the site; `node samples/run-demo.mjs` unchanged; README section read | Carl, recorded in tasks.md section 4 |

Windows and Linux: the host has no OS-specific code, `run-demo.mjs` is already cross-platform,
and CI builds the host on Linux. A start on Windows and Linux is not observed in this change
(same as `add-sample-package`); Carl may add it.

Validation for worker blocks: `node --test samples/run-demo.test.mjs`,
`dotnet build samples/Acme.ContactForm.slnx`, `dotnet test --solution samples/Acme.ContactForm.slnx`;
the host block also starts the host and checks with `curl`: `curl -sI http://localhost:15329/`
answers 307 to `https://localhost:44365/`, and `curl -sk https://localhost:44365/` returns the
Home page; then stops it.

## Risks / Trade-offs

- [Aspire 17 API differs from the names used here (`AddProject` with `launchProfileName`,
  endpoint `IsProxied`, `AppHostDirectory`)] → the worker checks them against the 17.0.1
  package before writing code and stops and reports on any difference.
- [The dashboard's own https endpoint needs the development certificate] → the same one-time
  trust step covers it; documented in the new README section.
- [Both starts run at once] → the second fails on the taken port; the README says one at a
  time.
- [The prepare step adds a few seconds to each host start] → only the up-to-date check runs
  when the bundle is current.
- [Aspire releases often] → the SDK version is pinned; an upgrade is a deliberate change.

## Migration Plan

None: a new, additive start. Rollback: delete `samples/Acme.ContactForm.AppHost`, its `.slnx`
line, the `--prepare` mode and the README section.
