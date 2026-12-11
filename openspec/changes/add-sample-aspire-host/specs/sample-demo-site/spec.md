# Spec Delta

## ADDED Requirements

### Requirement: Second start through a local host
The repository SHALL document a second command that starts the demo site through a local host
wrapping the sample (the host start), alongside the existing documented start command (the lead
start). The host start SHALL need no prerequisite beyond the lead start's: no extra command-line
tool to install and no container runtime. The two starts need not behave the same beyond what
these requirements state.

#### Scenario: Lead start still works
- **WHEN** a developer runs the lead start command after this change
- **THEN** it behaves as it did before this change

### Requirement: Host start shows the working demo
From a clone, with only the sample's documented prerequisites and the documented certificate
step, the host start SHALL run the demo site so a developer can see the sample working: the
Home and Contact pages, and the backoffice with the demo administrator login, the licensing
dashboard and the demo key picker.

#### Scenario: Host start from a clone
- **WHEN** a developer clones the repository, trusts the local development certificate, and
  runs the documented host start command
- **THEN** the demo site starts at the secure address the documentation gives for the host
  start, the Home page is shown at the site root, the Contact page shows the contact form, and
  the developer can log in to the backoffice with the documented demo administrator

#### Scenario: Backoffice extension present on first run
- **WHEN** the developer runs the host start on a clone where the backoffice client was never
  built
- **THEN** once the site is up, the administrator sees the licensing dashboard with the demo key
  picker

#### Scenario: Site cannot be prepared
- **WHEN** the host start cannot prepare what the site needs to run the demo
- **THEN** the site is not started, and the terminal where the command was run says what failed

### Requirement: Stopping the host start
Stopping the host start from its terminal SHALL stop the demo site with it.

#### Scenario: Stop from the terminal
- **WHEN** the developer stops the host start from the terminal it runs in
- **THEN** the demo site stops, and its address no longer answers

### Requirement: Both starts documented, lead start first
The sample documentation SHALL keep the lead start as the first-run instructions and SHALL
describe the host start in its own section: its command, that it needs no extra prerequisite,
the address to browse to, how to stop it, and that a dashboard opens alongside and is not
needed to use the demo.

#### Scenario: Reader looks for how to start
- **WHEN** a reader opens the sample documentation to run the demo
- **THEN** the first-run instructions give the lead start, and a separate section gives the host
  start with the points this requirement lists

### Requirement: Host start built on every change
The host SHALL be built with the rest of the sample by the automated checks that run on every
pull request and push to `main` that changes the sample or the library, and SHALL never be
packed or published by the release.

#### Scenario: Host broken by a change
- **WHEN** a pull request leaves the host unable to build
- **THEN** the sample's automated checks fail for that pull request

#### Scenario: Release run
- **WHEN** a release is published
- **THEN** no package or release asset contains the host
