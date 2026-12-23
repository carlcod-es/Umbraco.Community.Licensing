# Spec Delta

## ADDED Requirements

### Requirement: One start through a local host
The documented start command SHALL start the demo site through a local host wrapping the sample
(the host start), and it SHALL be the only documented start. It SHALL need no prerequisite
beyond the .NET SDK and Node versions the sample documents: no command-line tool for the
developer to install by hand and no container runtime.

#### Scenario: Reader looks for how to start
- **WHEN** a reader opens the sample documentation to run the demo
- **THEN** the first-run instructions give one start command, the host start, and no other

### Requirement: Host start fetches its own tooling
The host start MAY download and set up its own tooling the first time the sample is built,
without asking. The developer SHALL not need to install it by hand.

#### Scenario: First host start on a machine without the host's tooling
- **WHEN** a developer with only the sample's documented prerequisites runs the host start for
  the first time
- **THEN** the host's tooling is downloaded and set up by itself, and the host start goes on to
  run the demo site

### Requirement: Host start builds the backoffice client
The host start SHALL install and build the sample's backoffice client before it starts the demo
site, so that the licensing dashboard and demo key picker are present on a clone where the
client was never built. When the client cannot be installed or built, the host start SHALL not
start the site, and SHALL show the failed step and its output in the host's dashboard.

#### Scenario: Backoffice extension present on first run
- **WHEN** the developer runs the host start on a clone where the backoffice client was never
  built
- **THEN** the client is built before the site starts, and the backoffice shows the licensing
  dashboard with the demo key picker

#### Scenario: Client cannot be built
- **WHEN** the backoffice client cannot be installed or built
- **THEN** the demo site is not started, and the host's dashboard shows the failed step as failed
  with its output

### Requirement: Host start checks Node
Before it starts anything, the host start SHALL check the installed Node version. A Node version
older than the sample documents, or no Node, SHALL stop the host start with a message naming the
version needed.

#### Scenario: Node too old
- **WHEN** the developer runs the host start with a Node version older than the sample documents,
  or with no Node installed
- **THEN** the host start stops before starting the site, with a message naming the Node version
  needed

### Requirement: Host start checks the certificate
The host start's own tooling MAY create and trust the local development certificate. The host
start SHALL then check that the certificate is trusted. When it is not, the host start SHALL go
on, with a warning in the terminal or the host's dashboard that names the trust command and the
sample documentation section for it.

#### Scenario: Certificate not trusted
- **WHEN** the developer runs the host start and the local development certificate is still
  untrusted when the host checks it (trusting it was declined or failed)
- **THEN** a warning names the trust command and the sample documentation section for it, and the
  demo site still starts

### Requirement: Stopping the host start
Stopping the host start from the terminal it was started in SHALL stop the demo site.

#### Scenario: Stop from the terminal
- **WHEN** the developer presses Ctrl+C in the terminal running the host start
- **THEN** the demo site stops, and its address no longer answers

### Requirement: Host start documented
The sample documentation SHALL describe the host start in its first-run instructions: its
command, the prerequisites, that its first build downloads its own tooling, the certificate step,
that the start may itself create and trust the certificate and on which systems it asks first,
the address to browse to, how to stop it, and that a dashboard opens alongside and is not needed
to use the demo.

#### Scenario: Reader follows the first-run instructions
- **WHEN** a reader follows the sample documentation's first-run instructions
- **THEN** they find every point this requirement lists, and the command runs as written

### Requirement: Host start built on every change
The host SHALL be built with the rest of the sample by the automated checks that run on every
pull request and push to `main` that changes the sample or the library, and SHALL never be
packed or published by the release.

#### Scenario: Host broken by a change
- **WHEN** a pull request leaves the host unable to build
- **THEN** the sample's automated checks fail for that pull request

#### Scenario: Release run
- **WHEN** the release runs
- **THEN** no package or release asset contains the host
