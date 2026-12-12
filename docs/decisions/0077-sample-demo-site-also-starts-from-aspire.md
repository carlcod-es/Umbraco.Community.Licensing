# PDR-0077: The sample demo site also starts from an Aspire host

- Status: Superseded by PDR-0078
- Date: 2026-12-11
- Source: `add-sample-aspire-host` design.md Q1, Q2, Q3, Q5, Q6 (from FR-29). Amends PDR-0070.
- Personas: implementor and vendor (a familiar one-command start through an Aspire host, as well
  as the existing one). Site owner (primary), backoffice editor, site visitor: unaffected; the
  sample is never published. Nobody who
  clones the repository is made to install anything new: the existing start stays.

## Context

PDR-0070 promised one command from a clone to a logged-in backoffice: `node
samples/run-demo.mjs`. Carl wants the demo site also to start from an Aspire host wrapping the
sample (FR-29, 2026-12-11). Aspire is Carl's constraint. The goal is the one-command start only.

## Decision

- **Two documented starts.** The existing start (`node samples/run-demo.mjs`) stays and stays
  first in the sample's "First run" instructions. The Aspire start is described in its own
  section.
- **The Aspire start command** is `dotnet run --project samples/Acme.ContactForm.AppHost`. It
  needs no prerequisite beyond the sample's existing ones (.NET 10 SDK, Node 24.13 or newer): no
  Aspire CLI, no container runtime, no database container.
- **Two ways to run the demo, not two identical starts** (Carl, 2026-12-11). From a clone, the
  Aspire start runs the demo site so a developer can see the sample working: Home and Contact
  pages, backoffice login with the demo administrator, the licensing dashboard and the demo key
  picker. When it cannot prepare what the site needs, it does not start the site and says what
  failed in its terminal. It need not match the existing start in address, certificate check,
  settings or data.
- **The Aspire dashboard** opens alongside; the README mentions it, and nothing in the demo
  needs it.
- **Stopping** the Aspire start from its terminal stops the site.
- **Operating systems**: Windows, macOS and Linux, as for the rest of the sample.
- **Verification under Aspire** is a smaller observed check (from a clone: pages, backoffice
  login, dashboard and demo picker; stop). The full checks of `add-sample-package` run under the existing start
  only.
- Everything else in PDR-0070 (as amended by PDR-0072) stands.

## Reasons

- Many .NET developers start local solutions from an Aspire host; offering it makes the sample
  quicker to try for them.
- Retiring `run-demo.mjs` would make an Aspire-specific install a condition of trying the
  sample (Carl, 2026-12-11). Keeping it first keeps the plainest start in front.
- The purpose of either start is to let people see how the sample works; holding the Aspire start
  to the existing start's every step would add requirements nobody needs (Carl, 2026-12-11).
- Repeating every manual check under both starts would double Carl's verification for a site
  that is the same either way.

## Rejected options
| Option | Why rejected |
|---|---|
| Replace `run-demo.mjs` with the Aspire start | Forces an Aspire-specific install on everyone who clones (Carl, 2026-12-11) |
| `aspire run` as the documented command | Makes the Aspire CLI a new prerequisite |
| Aspire start leads in the README | The plainest start, with no Aspire involved, should be the first thing a reader tries |
| Full `add-sample-package` checks under both starts | Doubles manual verification for the same site |
| Aspire start identical to `run-demo.mjs` (address, certificate warning, settings, data) | Not needed to see the demo working (Carl, 2026-12-11) |
| Aspire start without a working backoffice extension on a fresh clone | The dashboard and picker, the point of the demo, would be missing |
| Add a database container or telemetry | Out of FR-29's goal; adds prerequisites (a container runtime) or site changes |

## Consequences

- `samples/README.md` gains a "Start with Aspire" section; "First run" is unchanged.
- The Aspire host is built with the sample on every change, so it cannot break unnoticed.
- Windows and Linux starts are covered by design and the Linux CI build, not by an observed
  start in this change.
