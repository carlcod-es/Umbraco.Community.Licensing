## Why

A developer trying the sample starts the demo site with `node samples/run-demo.mjs`. Many .NET
developers now expect to start a local solution from an Aspire host, and Carl wants the sample
to start that way (FR-29, Carl, 2026-12-11). Aspire is Carl's constraint.

Carl first asked for a second start alongside `run-demo.mjs`, so nobody who clones would have to
install Aspire's tooling. Building the host showed that the current Aspire release downloads its
own tooling on first build, with nothing to install by hand. Carl then chose the Aspire host as
the only start, doing all the building and running, with `run-demo.mjs` retired (Carl,
2026-12-12).

Ordering: this change is applied only after `add-sample-package` is archived (FR-29 status row,
Carl 2026-12-11). It builds on that change's `sample-demo-site` requirements.

## What Changes

- **One way to start the demo site**: `dotnet run --project samples/Acme.ContactForm.AppHost`
  starts the demo site through an Aspire host that wraps the sample. It replaces
  `node samples/run-demo.mjs`, which is removed with its tests.
- **No new prerequisite to install by hand**: the .NET 10 SDK and Node 24.13 or newer, as today.
  The first build downloads Aspire's own tooling by itself. No container runtime, no database
  container.
- **The host builds what the site needs**: it installs and builds the backoffice client before
  the site starts, so a fresh clone gets the licensing dashboard and demo key picker. When that
  fails, the site is not started and the failure shows in the Aspire dashboard (Carl,
  2026-12-12).
- **The host keeps the two pre-checks** `run-demo.mjs` had (Carl, 2026-12-12): a Node version
  that is too old stops the start with a message naming the version needed; an untrusted
  development certificate gives a warning naming the trust command, and the start goes on.
- **The start may trust the certificate itself** (Carl, 2026-12-16): Aspire's tooling creates and
  trusts the development certificate before our check, asking first on Windows and macOS but not
  on Linux. Accepted and documented; our warning is the fallback.
- **The Aspire dashboard** opens alongside; the README mentions it, and nothing in the demo
  needs it. Ctrl+C in the terminal stops the host and the site.
- **Full checks under Aspire**: Carl's observed checks run under the Aspire start, including
  `add-sample-package` tasks 10.3 to 10.6, which were written for `run-demo.mjs` and never run
  (Carl, 2026-12-12).
- **Built on every change.** The host is built with the rest of the sample on every pull
  request and push that builds the sample.
- Out of this change: a database or any other container; telemetry from the site to the
  dashboard (no change to the site project); Aspire for the library, the vendor tool or the test
  suites; deployment.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `sample-demo-site`: adds requirements for the host start: the only documented start with no
  prerequisite to install by hand, its own tooling fetched on first build, the client built
  before the site starts, the Node and certificate pre-checks, stopping, the documentation, and
  the host built with the sample. The existing "Runs from a clone" and "Served at a secure local
  address" requirements are unchanged and are met by the host start.

## Impact

- **New project** `samples/Acme.ContactForm.AppHost`, added to `samples/Acme.ContactForm.slnx`.
  Covered by the `samples/**` row of the CLAUDE.md ownership table (worker-backend).
- **New dependencies** (Carl, 2026-12-11 and 2026-12-12; sample-only, never in the library or
  any package): `Aspire.Hosting.AppHost`, `Aspire.Hosting.Dotnet` and
  `Aspire.Hosting.JavaScript`, all 17.0.2 (17.0.1 until 2026-12-23,
  task 3.5). Aspire's tooling is fetched on first build. Advisory pins (Carl, 2026-12-23, task
  3.6): `YamlDotNet`, `Microsoft.Bcl.Cryptography`, `Microsoft.Extensions.Identity.Core`.
- **Removed**: `samples/run-demo.mjs` and `samples/run-demo.test.mjs`.
- **`samples/README.md`**: "First run" rewritten for the Aspire start.
- **`docs/development.md`**: its sample section updated.
- **CI** (`.github/workflows/sample.yml`): the `run-demo.test.mjs` step is removed; the solution
  build includes the host, and fetches Aspire's tooling.
- **Records**: PDR-0078 (supersedes PDR-0077; amends PDR-0070), ADR-0031 (supersedes ADR-0030;
  amends ADR-0029). `docs/feature-requests.md` FR-29 status row names this change.
- Unchanged: the library, the release, and the code of the site and package projects (their
  package references change in tasks 3.5 and 3.6).
- Personas: implementor and vendor get a familiar one-command start; site owner, backoffice
  editor and site visitor are unaffected (the sample is never published).
