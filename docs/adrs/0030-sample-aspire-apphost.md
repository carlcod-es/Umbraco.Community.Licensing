# ADR-0030: Sample Aspire AppHost reusing run-demo.mjs

- Status: Superseded by ADR-0031
- Date: 2026-12-11
- Dependency approval: Carl, 2026-12-11: `Aspire.Hosting.AppHost` and `Aspire.Hosting.Dotnet`
  `17.0.1` (current stable on 2026-12-11, MIT, net10.0), sample-only; no other Aspire hosting
  integration packages.
- Revised: 2026-12-11, before any host code was written. The first approval was the
  `Aspire.AppHost.Sdk` only, with `AddProject<T>`. The 17.0.1 check (tasks.md task 3.1; design.md Q4) found
  the SDK obsolete (warning ASPIRE012, an error under warnings-as-errors) and `AddProject<T>`
  obsolete in favour of `AddDotnetProject` from `Aspire.Hosting.Dotnet`. Carl approved the
  template route the same day.
- Source: `add-sample-aspire-host` design.md Q4, Q6 (from FR-29)

## Context

PDR-0077 adds a second start for the demo site, `dotnet run --project
samples/Acme.ContactForm.AppHost`, that must run a working demo from a clone (pages, backoffice
login, licensing dashboard, demo picker) and say in its terminal what failed when it cannot
prepare the site. It need not match `samples/run-demo.mjs` (ADR-0026, ADR-0029) step for step.
A fresh clone has no client bundle, so the client must be built before the site is useful.
Cross-platform; only the Aspire packages Carl approved may be added; the site project should
not change.

## Decision

- **Project**: `samples/Acme.ContactForm.AppHost/Acme.ContactForm.AppHost.csproj`,
  `Sdk="Microsoft.NET.Sdk"`, net10.0, `PackageReference` `Aspire.Hosting.AppHost` and
  `Aspire.Hosting.Dotnet` pinned exactly at 17.0.1, no project reference to the site, no
  `aspire.config.json`. In `samples/Acme.ContactForm.slnx`, so the
  existing sample CI build covers it. Scaffolded from the `aspire-apphost` template of
  `Aspire.ProjectTemplates` 17.0.1 in a temporary template hive, then trimmed to one `https`
  launch profile for the dashboard.
- **Preparation reuses `run-demo.mjs`**: a new `--prepare` argument runs every step up to and
  including the certificate check and exits without starting the site. The host's `Program.cs`
  runs `node <AppHostDirectory>/../run-demo.mjs --prepare` synchronously before building the
  app model, with output to the host's terminal; on failure the host exits 1 with a one-line
  message and the site is not started.
- **Site resource**: `AddDotnetProject("site", <site project path>, o => o.LaunchProfileName =
  "https")`, with both of the profile's endpoints (`https`, `http`) not proxied, so the site
  binds 44365 and 15329 itself, `UseHttpsRedirection()` forwards to 44365, and every address in
  the sample README stays valid. Not required by PDR-0077; chosen because it costs one line.
- **No change to the site project**: no service defaults, OpenTelemetry or health checks.

## Alternatives Considered

| Option | Why not |
|---|---|
| Aspire executable resource for the client build, site `WaitForCompletion` | Build failures shown only in the dashboard, not the terminal; repeats `npm.cmd` handling on Windows; a second copy of the build rule |
| `Aspire.Hosting.JavaScript` npm resource | Not approved (Carl, 2026-12-11); models a running dev server, not a one-off build |
| MSBuild target in the host project running the client build | Runs on every build, including CI and IDE builds; needs Node for any build of the solution |
| Prepare step re-implemented in C# in the host | More code for the same result; a second copy of the build rule |
| `Aspire.AppHost.Sdk/17.0.1` with `AddProject<T>` (the first approval) | Both obsolete in 17.0.1; ASPIRE012 and the obsolete-API warning fail a warnings-as-errors build unless suppressed, and Microsoft calls the suppression a temporary migration aid |
| File-based `apphost.cs` | Cannot be in the `.slnx`, so CI would need a new step to build it |
| Proxied endpoints (Aspire default) | Allowed by PDR-0077, but HTTPS redirection would point at the internal port and the README's addresses would not apply; not proxying costs one line |
| `aspire run` | Needs the Aspire CLI (rejected by PDR-0077) |
| `Aspire.Hosting.Testing` end-to-end test | A further dependency, not approved; the prototype bar is met by the CI build and Carl's observed start |

## Consequences

- `run-demo.mjs` gains one argument; `run-demo.test.mjs` covers the decision.
- An Aspire upgrade is a deliberate change of two pinned versions, checked by the CI build and
  an observed start.
- The dashboard uses the same development certificate; no extra trust step.
- Restoring the sample now downloads the two Aspire packages and their dependencies (including
  the orchestration and dashboard packages for the current platform).

## Reversal Cost

Low: delete the host project and its `.slnx` line, the `--prepare` argument and its tests, and
the README section. Nothing else depends on the host.
