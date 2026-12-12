# Architecture decision records (ADR)

An ADR records how the behaviour is built: algorithm, format, packaging, dependencies. Product
behaviour is a PDR (`docs/decisions/`). Test: if the stack changed, an ADR would be
reconsidered.

Cite as ADR-NNNN. Shape: Status, Context, Decision, Alternatives Considered, Consequences,
Reversal Cost. Statuses: Decided, Dropped, Superseded by ADR-NNNN, Amended by ADR-NNNN,
Deferred. Update this index in the same change as any status line.

## Index

| ADR | Title | Status |
|---|---|---|
| [ADR-0001](0001-signing-and-key-string.md) | Signing algorithm, key string envelope and signing key ID | Amended by ADR-0007 |
| [ADR-0002](0002-payload-format-and-strict-read.md) | Payload format and strict read | Amended by ADR-0007, ADR-0018 |
| [ADR-0003](0003-packaging-naming-and-dependencies.md) | Packaging, naming, clock and dependencies | Amended by ADR-0006, ADR-0010, ADR-0019 |
| [ADR-0004](0004-public-api.md) | Public API surface | Amended by ADR-0010 |
| [ADR-0005](0005-example-keys-and-test-strategy.md) | Example key strings and test strategy | Amended by ADR-0010, ADR-0024 |
| [ADR-0006](0006-test-runner-and-package-metadata.md) | Test runner and package metadata | Amended by ADR-0009 |
| [ADR-0007](0007-compact-payload-encoding.md) | Compact payload encoding and issue length check | Decided |
| [ADR-0008](0008-ci-runners-and-publishing.md) | CI host, runners and package publishing | Amended by ADR-0011, ADR-0016, ADR-0024 |
| [ADR-0009](0009-release-command-version-file-and-log.md) | Release command, version file and release log | Decided |
| [ADR-0010](0010-bare-package-name.md) | Bare package name for the library | Decided |
| [ADR-0011](0011-vendor-tool-packaging-and-versioning.md) | Vendor tool packaging and versioning | Decided |
| [ADR-0012](0012-vendor-tool-command-line-and-console.md) | Vendor tool command line and console | Superseded by ADR-0020 |
| [ADR-0013](0013-vendor-tool-database-and-folder.md) | Vendor tool database and folder | Amended by ADR-0017, ADR-0019, ADR-0020, ADR-0022 |
| [ADR-0014](0014-vendor-tool-private-key-encryption.md) | Vendor tool private-key encryption | Amended by ADR-0021 |
| [ADR-0015](0015-vendor-tool-backup-and-export-formats.md) | Vendor tool backup and export formats | Amended by ADR-0023 |
| [ADR-0016](0016-github-release-job.md) | GitHub Release job in the release run | Decided |
| [ADR-0017](0017-vendor-tool-guided-console-and-startup.md) | Vendor tool guided console and startup | Amended by ADR-0020, ADR-0025 |
| [ADR-0018](0018-text-rule-character-table.md) | Text rule character table | Decided |
| [ADR-0019](0019-vendor-tool-typed-values-and-named-files.md) | Vendor tool typed values, matching and named files | Amended by ADR-0020; named files amended for PDR-0061 and PDR-0062 (2026-11-12) |
| [ADR-0020](0020-vendor-tool-menu-session-and-console.md) | Vendor tool menu session and console | Amended by ADR-0025 |
| [ADR-0021](0021-vendor-tool-session-passphrase-and-idle-lock.md) | Vendor tool session passphrase and idle lock | Amended by ADR-0022 |
| [ADR-0022](0022-vendor-tool-release-marks-installation-switch-and-pasted-keys.md) | Vendor tool release marks, installation switch and pasted keys | Decided |
| [ADR-0023](0023-vendor-tool-backup-version-check.md) | Vendor tool backup version check | Decided |
| [ADR-0024](0024-release-run-skips-performance-tests.md) | Release run skips the performance tests | Decided |
| [ADR-0025](0025-vendor-tool-rich-console-rendering.md) | Vendor tool rich console rendering | Decided |
| [ADR-0026](0026-sample-solution-umbraco-and-ci.md) | Sample solution, Umbraco version and CI | Decided |
| [ADR-0027](0027-sample-backoffice-api-and-client.md) | Sample backoffice API and client | Decided |
| [ADR-0028](0028-sample-demo-keys-generation-and-clock.md) | Sample demo keys, generation and demo clock | Decided |
| [ADR-0029](0029-sample-demo-site-https-and-pages.md) | Sample demo site served over HTTPS, with Home and Contact pages | Amended by ADR-0031 |
| [ADR-0030](0030-sample-aspire-apphost.md) | Sample Aspire AppHost reusing run-demo.mjs | Superseded by ADR-0031 |
| [ADR-0031](0031-sample-aspire-apphost-builds-and-runs-demo.md) | Sample Aspire AppHost builds and runs the demo | Decided |
