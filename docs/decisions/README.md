# Product decision records (PDR)

A PDR records how the library behaves as a site owner, implementor or vendor experiences it.
Test: if the technology stack changed, the PDR would still hold. Technology decisions are ADRs
(`docs/adrs/`). The reasons and rejected options are source material for the library's user
documentation.

Cite as PDR-NNNN. Statuses: Decided, Dropped, Superseded by PDR-NNNN, Amended by PDR-NNNN,
Deferred. Update this index in the same change as any status line.

## Index

| PDR | Title | Status |
|---|---|---|
| [PDR-0001](0001-one-key-per-product.md) | One key per product | Decided |
| [PDR-0002](0002-evaluation-states-and-claims.md) | Evaluation states and what a result reports | Amended by PDR-0018, PDR-0020, PDR-0026 |
| [PDR-0003](0003-empty-key-is-missing.md) | An empty or whitespace-only key is missing | Decided |
| [PDR-0004](0004-product-id-reference-identifier.md) | Product ID, license reference and key identifier | Amended by PDR-0020, PDR-0023 |
| [PDR-0005](0005-random-key-part.md) | Random key part at every issue | Decided |
| [PDR-0006](0006-issue-time-informational.md) | Issue time is informational | Decided |
| [PDR-0007](0007-expiry-to-the-second.md) | Expiry is a stated UTC date and time to the second | Decided |
| [PDR-0008](0008-display-name.md) | Display name | Amended by PDR-0042 |
| [PDR-0009](0009-vendor-tag.md) | Vendor tag | Decided |
| [PDR-0010](0010-feature-types-and-names.md) | Feature types, name rule and lookup | Amended by PDR-0019 |
| [PDR-0011](0011-numbers-not-additive.md) | Numbers are not additive-only | Decided |
| [PDR-0012](0012-text-is-opaque.md) | Text values are opaque; no text set | Amended by PDR-0042 |
| [PDR-0013](0013-reissue-from-presented-key.md) | Reissue from the presented key | Amended by PDR-0021 |
| [PDR-0014](0014-personal-data-by-guidance.md) | Personal data kept out by vendor guidance | Decided |
| [PDR-0015](0015-signing-keys-and-rotation.md) | Signing keys, trusted set and rotation | Decided |
| [PDR-0016](0016-feature-definitions-at-issue.md) | Feature definitions at issue | Decided |
| [PDR-0017](0017-length-limits.md) | Length limits | Amended by PDR-0025 |
| [PDR-0018](0018-not-supported-state.md) | Not supported state; empty trusted set at setup | Decided |
| [PDR-0019](0019-typed-lookups-only.md) | Typed feature lookups only | Decided |
| [PDR-0020](0020-identifier-required.md) | A key without a valid identifier is unreadable | Amended by PDR-0023 |
| [PDR-0021](0021-reissue-fixes-product-and-reference.md) | A reissue keeps its product and reference | Decided |
| [PDR-0022](0022-evaluation-per-request.md) | Evaluation on every request | Decided |
| [PDR-0023](0023-key-identifier-prefix.md) | Vendor-chosen key identifier prefix | Decided |
| [PDR-0024](0024-beta-without-stability-promise.md) | Beta release with no stability promise | Decided |
| [PDR-0025](0025-issue-refuses-oversized-key.md) | Issue refuses a key too long to deploy | Decided |
| [PDR-0026](0026-claimed-product-meets-product-id-rule.md) | A claimed product is reported only when it is a valid product ID | Decided |
| [PDR-0027](0027-release-versioning-and-log.md) | Release versioning and release log | Amended by PDR-0029, PDR-0058 |
| [PDR-0028](0028-test-coverage-per-release.md) | Test coverage per release | Amended by PDR-0060 |
| [PDR-0029](0029-release-tag-matches-log.md) | A release tag must match its release log row | Decided |
| [PDR-0030](0030-vendor-tool-audience-and-operation.md) | Vendor tool audience and operation | Amended by PDR-0039, PDR-0048; to revisit: FR-26 (PDR-0046) |
| [PDR-0031](0031-tool-folder-moving-and-backups.md) | Tool folder, moving and backups | Amended by PDR-0038, PDR-0040, PDR-0041, PDR-0045, PDR-0048, PDR-0052, PDR-0057; to revisit: FR-26 (PDR-0046) |
| [PDR-0032](0032-private-keys-protected-by-passphrase.md) | Private keys protected by a passphrase | Amended by PDR-0039, PDR-0043, PDR-0049; to revisit: FR-26 (PDR-0046) |
| [PDR-0033](0033-license-records-and-customer-data.md) | License records and customer data | Amended by PDR-0043, PDR-0059; to revisit: FR-26 (PDR-0046) |
| [PDR-0034](0034-reissue-and-renewal-from-records.md) | Reissue and renewal from records | Amended by PDR-0039, PDR-0044, PDR-0048, PDR-0052, PDR-0055 |
| [PDR-0035](0035-signing-key-switch-standby-and-trusted-keys.md) | Signing key switch, standby keys and trusted keys | Amended by PDR-0047, PDR-0051, PDR-0056 |
| [PDR-0036](0036-feature-definitions-add-only.md) | Products and feature definitions are add-only | Amended by PDR-0043, PDR-0054 |
| [PDR-0037](0037-github-release-per-published-release.md) | A GitHub Release for each published release | Decided |
| [PDR-0038](0038-vendor-tool-operating-systems-and-terminals.md) | Vendor tool operating systems and terminals | Amended by PDR-0039, PDR-0040, PDR-0048 |
| [PDR-0039](0039-vendor-tool-guided-mode-only.md) | Vendor tool runs in guided mode only | Amended by PDR-0048, PDR-0049, PDR-0050; to revisit: FR-26 (PDR-0046) |
| [PDR-0040](0040-installation-moves-between-operating-systems.md) | An installation moves between operating systems | Decided |
| [PDR-0041](0041-finding-the-installation-at-startup.md) | Finding the installation at startup | Amended by PDR-0048 |
| [PDR-0042](0042-text-rule-allows-characters-by-kind.md) | Text rule allows characters by kind | Decided |
| [PDR-0043](0043-vendor-tool-typed-values.md) | Vendor tool typed values | Decided |
| [PDR-0044](0044-switch-off-means-not-granted.md) | A switch typed as off means not granted | Amended by PDR-0048, PDR-0064 |
| [PDR-0045](0045-tool-never-overwrites-files-or-creates-folders.md) | The tool never overwrites a file or creates a folder it was not asked for | Amended by PDR-0048, PDR-0062 |
| [PDR-0046](0046-records-portable-to-a-central-database.md) | Records can move to a central database | Decided |
| [PDR-0047](0047-switch-confirms-when-new-key-not-in-a-release.md) | A switch confirms whenever the new active key is not in a release | Amended by PDR-0050, PDR-0051 |
| [PDR-0048](0048-vendor-tool-menu-session.md) | The vendor tool runs as a menu session | Amended by PDR-0050, PDR-0052, PDR-0053, PDR-0063, PDR-0064, PDR-0065, PDR-0066 |
| [PDR-0049](0049-passphrase-kept-for-a-session-with-idle-lock.md) | Passphrase kept for a session, with an idle lock | Amended by PDR-0050, PDR-0052 |
| [PDR-0050](0050-menu-session-refinements.md) | Menu session refinements | Decided |
| [PDR-0051](0051-release-confirmed-per-product.md) | Release confirmed per product | Decided |
| [PDR-0052](0052-menu-session-review-refinements.md) | Menu session review refinements | Decided |
| [PDR-0053](0053-unexpected-failure-in-a-session.md) | Unexpected failure in a session | Decided |
| [PDR-0054](0054-product-defines-at-most-50-features.md) | A product defines at most 50 features | Decided |
| [PDR-0055](0055-expired-license-not-resent.md) | An expired license is not resent | Decided |
| [PDR-0056](0056-trusted-key-comment-lines.md) | Trusted key comment lines start with `//` | Decided |
| [PDR-0057](0057-restore-asks-before-importing.md) | Restore asks before importing | Decided |
| [PDR-0058](0058-partly-published-release-is-failed.md) | A partly published release is a failed release | Decided |
| [PDR-0059](0059-clearing-customer-details-asks-first.md) | Clearing customer details asks first | Decided |
| [PDR-0060](0060-release-run-does-not-check-timing.md) | The release run does not check timing | Decided |
| [PDR-0061](0061-typed-path-may-start-with-tilde.md) | A typed path may start with `~` for the home folder | Decided |
| [PDR-0062](0062-missing-output-folder-created-after-asking.md) | A missing output folder is created after asking | Decided |
| [PDR-0063](0063-vendor-tool-lists-chosen-with-arrow-keys.md) | Vendor tool lists are chosen with the arrow keys | Decided |
| [PDR-0064](0064-switch-features-chosen-together.md) | Switch features are chosen together | Decided |
| [PDR-0065](0065-review-before-signing.md) | Review before signing: Sign, Change answers or Cancel | Decided |
| [PDR-0066](0066-vendor-tool-screen-presentation.md) | Vendor tool screen presentation | Decided |
| [PDR-0067](0067-sample-product-package.md) | A sample product package shows the library in use | Amended by PDR-0070, PDR-0073 |
| [PDR-0068](0068-sample-shows-each-persona.md) | What the sample product shows each persona | Amended by PDR-0071, PDR-0074 |
| [PDR-0069](0069-sample-demo-keys-and-picker.md) | Sample demo keys and the demo key picker | Amended by PDR-0076 |
| [PDR-0070](0070-sample-demo-administrator-committed.md) | The sample demo site has a committed demo administrator | Amended by PDR-0072, PDR-0077, PDR-0078 |
| [PDR-0071](0071-sample-log-level-follows-condition.md) | The sample's log level follows the license condition | Decided |
| [PDR-0072](0072-sample-demo-site-served-securely.md) | The sample demo site is served at a secure local address | Decided |
| [PDR-0073](0073-sample-demo-site-pages.md) | The sample demo site has Home and Contact pages in a simple layout | Amended by PDR-0075 |
| [PDR-0074](0074-sample-submissions-hidden-when-not-covered.md) | The sample hides submissions the license does not cover | Decided |
| [PDR-0075](0075-sample-demo-site-about-and-repo-link.md) | The sample demo site says what it is and links to the project | Decided |
| [PDR-0076](0076-sample-default-key-five-a-month.md) | The sample's default demo key allows five submissions a month | Decided |
| [PDR-0077](0077-sample-demo-site-also-starts-from-aspire.md) | The sample demo site also starts from an Aspire host | Superseded by PDR-0078 |
| [PDR-0078](0078-aspire-host-only-demo-start.md) | The Aspire host is the only start of the demo site | Decided |

## Template

```markdown
# PDR-NNNN: <title>

- Status: Decided
- Date: YYYY-MM-DD
- Source: <change> design.md R<n> / Q<n>
- Personas: <who it serves; who it could harm and why it does not>

## Context
<the problem, in product terms>

## Decision
<the behaviour>

## Reasons
<why; these feed the user documentation>

## Rejected options
| Option | Why rejected |
|---|---|

## Consequences
<costs accepted, documentation it requires>
```
