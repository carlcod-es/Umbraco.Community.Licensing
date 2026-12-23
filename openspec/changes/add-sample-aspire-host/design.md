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
  constraint (FR-29); only the Aspire packages Carl approved may be added (Q4, Q12),
  plus the advisory pins of task 3.6.

Found while applying (2026-12-11, tasks 3.1 and 3.2 of the first plan): Aspire 17.0.1 marks the
AppHost SDK and `AddProject<T>` obsolete (Q4); a C# AppHost always needs Aspire's CLI bundle, so
`dotnet run` on the host runs through the Aspire CLI, and a build with no CLI installed fetches
it with `dnx aspire.cli@17.0.1 setup` into `~/.aspire` (Q8); the CLI writes
`aspire.config.json` beside the project; the host's own startup output is shown only when the
host fails to start. Carl then chose the Aspire host as the only start (Q9).

This change is applied only after `add-sample-package` is archived (Q7), so its
`sample-demo-site` spec is in `openspec/specs/` when this change's delta is synced.

## Bar

**Prototype.** The sample is never published and runs only on a developer's machine; the host
adds no licensing code. The host is checked by the CI build, by the worker's observed runs, and
by Carl's observed checks (Test strategy). No automated end-to-end test of the host: that would
need Aspire's testing package, a further dependency not approved (Q4, Q12). With
`run-demo.mjs` gone, the pre-check decisions (version comparison, warning text) live in the host
and are checked by observed runs only.

## Goals / Non-Goals

**Goals:**
- One start that builds and runs everything: Node and certificate pre-checks, client install and
  build, then the site (Q9 to Q11).
- The site project is not changed for the host (task 3.5 updates its Umbraco version only).

**Non-Goals:**
- Service defaults, OpenTelemetry, health checks or service discovery in the site.
- Reporting a failed client build in the terminal (Q10).
- A file-based (`apphost.cs`) host.
- Rebuilding the client only when it is stale: the host installs and builds on every start.

## Questions settled in this change

| Q | Question | Answer | Records |
|---|---|---|---|
| Q1 | How the Aspire start relates to `run-demo.mjs` | First: both kept, `run-demo.mjs` leading (Carl, 2026-12-11). Replaced by Q9 | PDR-0077 (superseded) |
| Q2 | The Aspire start command and any new prerequisite | `dotnet run --project samples/Acme.ContactForm.AppHost`; no new prerequisite to install by hand, no container runtime. The dashboard opens as a side effect and is not a requirement (Carl, 2026-12-11; Q8 for Aspire's tooling) | PDR-0078 |
| Q3 | Which checks must pass under the Aspire start | First: a smaller check (Carl, 2026-12-11). Replaced by Q11 | PDR-0077 (superseded) |
| Q4 | New dependencies and project | `Aspire.Hosting.AppHost` and `Aspire.Hosting.Dotnet` 17.0.1 (Carl, 2026-12-11; first approved as the AppHost SDK only, revised the same day when the 17.0.1 check found `Aspire.AppHost.Sdk` obsolete, warning ASPIRE012, and `AddProject<T>` obsolete in favour of `AddDotnetProject`); `Aspire.Hosting.JavaScript` added by Q12; new project `samples/Acme.ContactForm.AppHost`, covered by the `samples/**` ownership row | ADR-0031 |
| Q5 | What the Aspire start must match from `run-demo.mjs` (FR-29 issue 1) | First: nothing step for step (Carl, 2026-12-11). With `run-demo.mjs` retired, the host keeps its two pre-checks (Q10) and builds the client (Q9) | PDR-0078 |
| Q6 | Operating systems (FR-29 issue 4) | Windows, macOS and Linux, as for the rest of the sample; no OS-specific code in the host (project constraint) | PDR-0078, ADR-0031 |
| Q7 | When the change is applied | Proposed on 2026-12-11; applied after `add-sample-package` is archived (Carl, 2026-12-11) | none |
| Q8 | Aspire 17 fetches its own CLI on first build; does that break "no Aspire CLI"? | Accepted: nothing to install by hand; the first build, locally and in CI, fetches Aspire's tooling (Carl, 2026-12-12) | PDR-0078, ADR-0031 |
| Q9 | Keep `run-demo.mjs`? | No: the Aspire host is the only start and does all the building and running; `run-demo.mjs` and its tests are removed (Carl, 2026-12-12) | PDR-0078, ADR-0031 |
| Q10 | Failures and pre-checks under the host | A failed client install or build shows in the dashboard; the site is not started; the terminal need not show it. The Node version check (stop) and the certificate check (warn, go on) are kept with the same messages (Carl, 2026-12-12) | PDR-0078 |
| Q11 | Which manual checks run under Aspire | The full checks, including `add-sample-package` tasks 10.3 to 10.6 (Carl, 2026-12-12) | PDR-0078 |
| Q12 | How the host installs and builds the client | `Aspire.Hosting.JavaScript` 17.0.1 (Carl, 2026-12-12) | ADR-0031 |
| Q13 | The Aspire CLI creates and trusts the development certificate before the host's check (found in the section 2 review) | Accepted and documented: Windows and macOS ask first, Linux does not. The host's warning stays as the fallback (Carl, 2026-12-16) | PDR-0078, ADR-0031 |

## Decisions

### Host project (ADR-0031)

- `samples/Acme.ContactForm.AppHost/Acme.ContactForm.AppHost.csproj` with
  `Sdk="Microsoft.NET.Sdk"`, net10.0 (inherited), and three `PackageReference` items pinned
  exactly at 17.0.2 (17.0.1 until 2026-12-23, task 3.5): `Aspire.Hosting.AppHost`,
  `Aspire.Hosting.Dotnet` and `Aspire.Hosting.JavaScript`; plus `YamlDotNet` 18.1.2, an advisory
  pin (task 3.6). No project reference to the site
  (`AddDotnetProject` takes its path). Added to `samples/Acme.ContactForm.slnx`. Inherits
  `samples/Directory.Build.props` (not packable; warnings as errors with the NU190x advisory
  exception).
- Scaffolded from the `aspire-apphost` template of `Aspire.ProjectTemplates` 17.0.1 in a
  temporary template hive, trimmed to one `https` launch profile for the dashboard; no
  `ASPIRE_ALLOW_UNSECURED_TRANSPORT`. The host code is in `AppHost.cs` (the template's name).
- `aspire.config.json`, which the Aspire CLI writes beside the project on the first run, is
  committed as the CLI writes it, so a run leaves the working tree clean.
- Alternatives (ADR-0031): `Aspire.AppHost.Sdk` with `AddProject<T>` (obsolete in 17.0.1); a
  file-based `apphost.cs` (cannot be in the `.slnx`, so CI would not build it without a new
  step).

### Pre-checks (ADR-0031)

- At the top of `AppHost.cs`, before the app model is built:
  - **Node**: run `node --version`; when `node` cannot be started, or the version is older than
    24.13, write `Node 24.13 or newer is required (this is <version or "not found">).` to
    stderr and exit 1. The site is not started.
  - **Certificate**: run `dotnet dev-certs https --check --trust`; on a non-zero exit, or when
    it cannot run, write the warning `run-demo.mjs` printed, with its last sentence kept as
    "Starting the site anyway.":
    `The .NET development certificate is not trusted, so the browser may warn about
    https://localhost:44365.` / `Trust it once with: dotnet dev-certs https --trust` /
    `See "Trust the development certificate" in samples/README.md. Starting the site anyway.`
    Then go on.
- Both run with `Process` (no shell; their output is captured, not shown), so
  nothing is OS-specific.
- Where the warning shows: the Aspire CLI shows the host's startup output only when the host
  fails to start, so the warning is logged to the `site` resource just before it starts, and shows
  in that resource's console log in the dashboard. When a failed client build keeps the site from
  starting, the warning does not show; accepted, since there is then no address to browse to.
- Before either check, the CLI (`dotnet run` goes through `aspire run`) creates the development
  certificate if there is none and trusts it if it is not trusted (Q13): a prompt on Windows and
  macOS, none on Linux. The host's check finds an untrusted certificate only when that was
  declined or failed. Read from the 17.0.1 source (`CertificateService.cs`), not observed.

### Building the client (ADR-0031)

- `builder.AddJavaScriptApp("client", <Client folder>, "build").WithNpm(install: true,
  installCommand: "ci")`: an installer resource runs `npm ci`, then the `client` resource runs
  `npm run build` once and exits. The site waits for it with `WaitForCompletion(client)`, so it
  starts only after a successful build; on a failure the site is not started and both
  resources' logs are in the dashboard (Q10).
- `npm ci` on every start, not `npm install`: it never rewrites `package-lock.json`, so a run
  leaves the working tree clean, and it installs what CI installs. It costs a reinstall on each
  start; the worker records the time.
- The JavaScript package handles `npm.cmd` on Windows.

### Running the site (ADR-0031)

- `AddDotnetProject("site", "../Acme.ContactForm.Site/Acme.ContactForm.Site.csproj", o =>
  o.LaunchProfileName = "https")` (a relative path is resolved from the AppHost directory), so
  the environment variables and URLs come from the site's `https` profile.
- Both endpoints from the profile (`https` 44365, `http` 15329; names confirmed in the first
  plan's task 3.2 run) set to not proxied, so the site itself listens on the ports the README
  uses, and `UseHttpsRedirection()` sends the plain address to 44365.
- No change to the site project: Aspire's injected telemetry variables are ignored by a site
  that does not configure OpenTelemetry.

### Retiring `run-demo.mjs`

- `samples/run-demo.mjs` and `samples/run-demo.test.mjs` are deleted, including the
  `--prepare` mode and the entry-guard fix made earlier in this change.
- `.github/workflows/sample.yml`: the "Demo runner tests" step is removed; the client install
  and build steps stay (the Release build packs the bundle). The solution build now builds the
  host and, on a runner with no Aspire CLI, fetches it (Q8).
- `samples/README.md`: "First run" gives the Aspire start: the command, prerequisites, that the
  first build downloads Aspire's tooling into the user folder, the certificate step (by hand first,
  to avoid a prompt; otherwise the start does it, asking on Windows and macOS but not on Linux;
  the fallback warning is in the `site` log in the dashboard), the
  address, the dashboard (its login link is in the terminal; not needed), Ctrl+C to stop. Every
  other mention of `run-demo.mjs` (the certificate section, `Client/`, the demo setting) is
  rewritten for the host.
- `docs/development.md`: the sample section and its CI step list follow; the client generator
  step starts the site with the host too.

## Test strategy

Prototype bar (Bar).

| Level | What | How |
|---|---|---|
| Build | Host builds with warnings as errors in Debug and Release; sample solution and tests unchanged otherwise; root solution unchanged | `dotnet build samples/Acme.ContactForm.slnx` (and `-c Release`); `dotnet build Umbraco.Community.Licensing.slnx`; CI `sample.yml` |
| Observed (worker) | From the repo root with no `node_modules` and no bundle: client installed and built, then the site; 307 from the plain address; Home page; Ctrl+C (SIGINT to the process group) stops all; invalid `package.json`: client failed, site not started; a fake `node` reporting v20: exit 1 with the message; a failing certificate check (temporary local edit, reverted): warning shown and site started | Worker runs in task 2.2 |
| Observed (Carl) | macOS fresh copy: pages, backoffice login, dashboard and picker, stop; `add-sample-package` checks 10.3 to 10.6 under the host; CI green on a pull request to `main`; README read | tasks.md section 4 |

Windows and Linux: the host has no OS-specific code and CI builds it on Linux. A start on
Windows and Linux is not observed in this change; Carl may add it.

Validation for worker blocks: `dotnet build samples/Acme.ContactForm.slnx`,
`dotnet test --solution samples/Acme.ContactForm.slnx`.

## Risks / Trade-offs

- [Aspire 17 API differs from the names used here (`AddJavaScriptApp` path resolution,
  `WithNpm` `installCommand`, `WaitForCompletion` on a JavaScript resource, the run script
  exiting being treated as completion)] → the worker checks them against the 17.0.1 packages
  before writing code, and stops and reports on any difference.
- [The start changes certificate trust, without asking on Linux] → accepted and stated in the
  README (Q13).
- [The certificate warning hidden on a successful start] → logged to the `site` resource, shown in
  the dashboard (Pre-checks).
- [Environment variables set in the terminal may not reach the site under the host (the README's
  "turn the demo off for one run")] → the worker checks; if they do not, it stops and reports.
- [First build needs network for Aspire's tooling; CI too] → accepted (Q8); Carl confirms CI on
  a pull request to `main`.
- [`npm ci` on every start is slower than run-demo's "build when stale"] → accepted for one
  simple path; the worker records the time.
- [Aspire releases often] → all three package versions are pinned; an upgrade is a deliberate
  change, and re-checks the `YamlDotNet` pin.

## Migration Plan

Developers who used `node samples/run-demo.mjs` use
`dotnet run --project samples/Acme.ContactForm.AppHost`. Rollback: restore `run-demo.mjs`, its
tests and the CI step from git, and delete the host project and its `.slnx` line.
