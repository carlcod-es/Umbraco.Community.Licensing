# ADR-0031: Sample Aspire AppHost builds and runs the demo

- Status: Decided
- Date: 2026-12-12; certificate handling corrected 2026-12-16
- Dependency approval: Carl, 2026-12-11 and 2026-12-12: `Aspire.Hosting.AppHost`,
  `Aspire.Hosting.Dotnet` and `Aspire.Hosting.JavaScript` `17.0.1` (current stable on
  2026-12-11, MIT, net10.0), sample-only; no other Aspire hosting integration packages. Aspire's
  CLI bundle is fetched by the build when it is not installed (Q8).
- Version update (Carl, 2026-12-23): the three packages to `17.0.2` (current stable). Findings below
  that name 17.0.1 were made on that version.
- Advisory pin (Carl, 2026-12-23): `YamlDotNet` `18.1.2` in the host project
  (GHSA-r5w3-c3gf-w53h). Not used directly: Aspire 17.0.2 brings in 18.1.0. Remove once Aspire
  brings in a patched version.
- Source: `add-sample-aspire-host` design.md Q4, Q6, Q8, Q9, Q12, Q13 (from FR-29). Supersedes
  ADR-0030. Amends ADR-0029 (the start and the certificate check move from `run-demo.mjs` to the
  host).

## Context

PDR-0078 makes `dotnet run --project samples/Acme.ContactForm.AppHost` the only start of the demo
site and retires `samples/run-demo.mjs`. The host must check Node and the development
certificate, install and build the backoffice client, then run the site, on Windows, macOS and
Linux. Aspire 17.0.1 marks the AppHost SDK and `AddProject<T>` obsolete; a C# AppHost runs
through Aspire's CLI, which the build fetches with `dnx` when it is missing. The site project
should not change.

## Decision

- **Project**: `samples/Acme.ContactForm.AppHost/Acme.ContactForm.AppHost.csproj`,
  `Sdk="Microsoft.NET.Sdk"`, net10.0, the three packages above and the advisory pin, all exact, no project
  reference to the site. In `samples/Acme.ContactForm.slnx`, so the sample CI build covers it.
  Scaffolded from the `aspire-apphost` template of `Aspire.ProjectTemplates` 17.0.1, trimmed to
  one `https` launch profile. `aspire.config.json`, written by the CLI, is committed.
- **Pre-checks in `AppHost.cs`**, before the app model is built: `node --version` (older than
  24.13 or missing: message to stderr, exit 1) and `dotnet dev-certs https --check --trust`
  (failing: the warning `run-demo.mjs` gave, logged to the `site` resource just before it starts,
  because the CLI hides the host's own output on a successful start; go on). Run with `Process`,
  no shell.
- **Certificate trust left to the CLI** (Q13): `dotnet run` goes through `aspire run`, which
  creates and trusts the development certificate before it launches the host. Not turned off.
- **Client**: `AddJavaScriptApp("client", <Client folder>, "build")` with
  `WithNpm(install: true, installCommand: "ci")`: `npm ci`, then `npm run build` once, as
  resources shown in the dashboard.
- **Site**: `AddDotnetProject("site", <site project path>, o => o.LaunchProfileName = "https")`,
  `WaitForCompletion` on the client, both profile endpoints (`https`, `http`) not proxied, so the
  site binds 44365 and 15329 itself and every address in the README stays valid.
- **Retired**: `samples/run-demo.mjs`, `samples/run-demo.test.mjs` and the "Demo runner tests"
  step in `.github/workflows/sample.yml`.
- **No change to the site project**: no service defaults, OpenTelemetry or health checks.

## Alternatives Considered

| Option | Why not |
|---|---|
| Keep `run-demo.mjs` as the host's prepare step (ADR-0030) | Carl wants the host to do all the building and running (PDR-0078) |
| `AddExecutable("npm", ...)` resources, no JavaScript package | No new package, but repeats `npm.cmd` handling on Windows; Carl chose the package (Q12) |
| MSBuild target in the host project running the client build | Runs on every build, including CI and IDE builds; needs Node for any build of the solution |
| `npm install` instead of `npm ci` on each start | Faster on a re-run, but can rewrite `package-lock.json` and leave the working tree dirty |
| Build only when stale (as `run-demo.mjs` did) | Custom staleness code in the host for a few seconds saved |
| `Aspire.AppHost.Sdk/17.0.1` with `AddProject<T>` | Both obsolete in 17.0.1; ASPIRE012 and the obsolete-API warning fail a warnings-as-errors build unless suppressed |
| Older Aspire line that runs without its CLI | An older line, for a sample meant to show a current setup (PDR-0078) |
| `ASPIRE_NON_INTERACTIVE=true` in the launch profile, to stop the CLI trusting the certificate | Linux still trusts it without asking; turns off the CLI's other prompts (Carl, 2026-12-16) |
| File-based `apphost.cs` | Cannot be in the `.slnx`, so CI would need a new step to build it |
| Proxied endpoints (Aspire default) | HTTPS redirection would point at the internal port and the README's addresses would not apply |
| `Aspire.Hosting.Testing` end-to-end test | A further dependency, not approved; the prototype bar is met by the CI build and observed runs |

## Consequences

- The pre-check logic (version comparison, warning text) loses its unit tests with
  `run-demo.test.mjs`; it is checked by observed runs (prototype bar).
- Every start reinstalls the client packages and rebuilds the bundle.
- The first build, locally and in CI, fetches Aspire's CLI bundle into `~/.aspire`, which needs
  network access.
- An Aspire upgrade is a deliberate change of three pinned versions, checked by the CI build and
  an observed start; re-check the `YamlDotNet` pin with it.
- The dashboard uses the same development certificate. The CLI creates and trusts it when needed,
  so the host's own check is a fallback for declined or failed trust.
- The certificate warning shows only in the `site` log in the dashboard, and not when a failed
  client build keeps the site from starting.

## Reversal Cost

Low: restore `run-demo.mjs`, its tests and the CI step from git; delete the host project and its
`.slnx` line; revert the README and `docs/development.md` sections.
