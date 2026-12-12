# PDR-0078: The Aspire host is the only start of the demo site

- Status: Decided
- Date: 2026-12-12
- Source: `add-sample-aspire-host` design.md Q8 to Q12 (raised in task 3.2). Supersedes PDR-0077.
  Amends PDR-0070.
- Personas: implementor and vendor (a familiar one-command start, nothing to install by hand).
  Site owner (primary), backoffice editor, site visitor: unaffected; the sample is never
  published.

## Context

PDR-0077 kept `node samples/run-demo.mjs` as the lead start and added an Aspire start beside it,
so nobody who clones would have to install Aspire's tooling. When the host was built, the
current Aspire release turned out to download and set up its own tooling on the first build,
with nothing to install by hand. With that cost gone, Carl chose one start.

## Decision

- **One start** (Carl, 2026-12-12): `dotnet run --project samples/Acme.ContactForm.AppHost`.
  `node samples/run-demo.mjs` is removed. PDR-0070's one documented command is now this one.
- **Prerequisites**: the .NET 10 SDK and Node 24.13 or newer, plus trusting the development
  certificate once. Nothing else to install by hand; the first build downloads Aspire's own
  tooling by itself (Carl, 2026-12-12). No container runtime, no database container.
- **The host builds and runs everything**: it installs and builds the backoffice client, then
  starts the site, so a fresh clone gets the licensing dashboard and demo key picker.
- **Failures** (Carl, 2026-12-12): when the client cannot be installed or built, the site is not
  started and the failed step shows in the Aspire dashboard with its output. The terminal need
  not show it.
- **Pre-checks kept** (Carl, 2026-12-12): a Node version older than 24.13, or no Node, stops the
  start with a message naming the version needed; an untrusted certificate gives the same
  warning as before (the trust command and the README section), and the start goes on.
- **The Aspire dashboard** opens alongside; the README mentions it, and nothing in the demo
  needs it. Ctrl+C in the terminal stops the host and the site.
- **Operating systems**: Windows, macOS and Linux, as for the rest of the sample.
- **Verification** (Carl, 2026-12-12): the full observed checks run under the Aspire start,
  including `add-sample-package` tasks 10.3 to 10.6.
- Everything else in PDR-0070 (as amended by PDR-0072) stands: the demo administrator, the
  secure address, no database server.

## Reasons

- One start is simpler to document and to verify than two.
- Carl's reason for keeping `run-demo.mjs` was that nobody should have to install Aspire's
  tooling by hand; the automatic download removes that cost.
- The pre-checks give the same early, plain messages developers had before.
- A failed client build is rare and shows clearly in the dashboard; reporting it in the terminal
  would need more custom code in the host.

## Rejected options
| Option | Why rejected |
|---|---|
| Keep both starts, `run-demo.mjs` first (PDR-0077) | Two starts to document and check, once the reason for the second is gone (Carl, 2026-12-12) |
| Keep `run-demo.mjs` as a hidden prepare step for the host | Carl wants the host to do all the building and running (Carl, 2026-12-12) |
| Pin an older Aspire release that runs without its own tooling | An older line, for a sample meant to show a current setup (Carl, 2026-12-12) |
| Show a failed client build in the terminal | More custom code; the dashboard is enough (Carl, 2026-12-12) |
| Drop the Node and certificate pre-checks | Developers lose the early, plain messages (Carl, 2026-12-12) |
| Smaller check under Aspire only | The Aspire start is now the only one; the `add-sample-package` checks were never run (Carl, 2026-12-12) |
| Add a database container or telemetry | Out of FR-29's goal; adds prerequisites (a container runtime) or site changes |

## Consequences

- `samples/README.md` "First run" describes the Aspire start; `docs/development.md` follows.
- The first build of the sample needs network access to fetch Aspire's tooling, on a
  developer's machine and in the automated checks; the developer's user folder gains Aspire's
  tooling folder.
- The Aspire host is built with the sample on every change, so it cannot break unnoticed.
- Windows and Linux starts are covered by design and the Linux CI build, not by an observed
  start in this change.
