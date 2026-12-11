## Why

A developer trying the sample starts the demo site with `node samples/run-demo.mjs`. Many .NET
developers now expect to start a local solution from an Aspire host, and Carl wants the sample
to offer that start too (FR-29, Carl, 2026-12-11). Aspire is Carl's constraint. The goal is a
second one-command start, not a replacement: anyone who clones the repository must still be
able to run the demo without anything Aspire-specific installed.

Ordering: this change is applied only after `add-sample-package` is archived (FR-29 status row,
Carl 2026-12-11). It builds on that change's `sample-demo-site` requirements.

## What Changes

- **A second way to start the demo site**: one documented command starts the demo site through
  an Aspire host that wraps the sample. It needs nothing beyond the sample's current
  prerequisites (.NET 10 SDK, Node 24.13 or newer): no Aspire CLI, no container runtime, no
  database container.
- **A way to see the demo working, not a copy of the existing start.** From a clone, the Aspire
  start runs the demo site with its pages, the backoffice login, the licensing dashboard and the
  demo key picker. It does not have to match `run-demo.mjs` step for step (Carl, 2026-12-11).
- **`run-demo.mjs` stays, and stays first.** `samples/README.md` keeps `node
  samples/run-demo.mjs` as the lead start in "First run" and describes the Aspire start in its
  own section, including the Aspire dashboard that opens alongside (shown, not required).
- **Smaller check under Aspire.** The full verification of `add-sample-package` (its tasks 10.3
  to 10.6) is not repeated under Aspire. Under Aspire, Carl checks that the site starts from a
  clone with the pages, backoffice login, dashboard and demo picker working, and that stopping
  the host stops the site.
- **Built on every change.** The Aspire host is built with the rest of the sample on every pull
  request and push that builds the sample, so it does not break unnoticed.
- Out of this change: retiring `run-demo.mjs`; requiring or documenting the Aspire CLI; a
  database or any other container; telemetry from the site to the dashboard (no change to the
  site project); Aspire for the library, the vendor tool or the test suites; deployment.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `sample-demo-site` (introduced by `add-sample-package`, not yet synced to `openspec/specs/`):
  adds requirements for the Aspire start: one command with no new prerequisite, the working demo
  from a clone, stopping, both starts documented with `run-demo.mjs` leading, and the host built
  with the sample. The existing "Runs from a clone" and "Served at a
  secure local address" requirements are unchanged.

## Impact

- **New project** `samples/Acme.ContactForm.AppHost`, added to `samples/Acme.ContactForm.slnx`.
  Covered by the `samples/**` row of the CLAUDE.md ownership table (worker-backend).
- **New dependency**: the Aspire AppHost SDK only (approved by Carl, 2026-12-11; sample-only,
  never in the library or any package). No Aspire hosting integration packages.
- **`samples/run-demo.mjs`**: may gain a prepare-only mode for the host (design.md); its
  default behaviour is unchanged. `samples/run-demo.test.mjs` covers the new mode.
- **`samples/README.md`**: a new "Start with Aspire" section; "First run" unchanged.
- **CI** (`.github/workflows/sample.yml`): no new step expected; the existing solution build
  now includes the host.
- **Records**: PDR-0077 (amends PDR-0070), ADR-0030. `docs/feature-requests.md` FR-29 status
  row names this change.
- Unchanged: the library, the site project, the package project, the release.
- Personas: implementor and vendor gain a familiar start; site owner, backoffice editor and
  site visitor are unaffected (the sample is never published).
