# Verification notes

## Repository preparation

- Compared all five source ZIP snapshots and cross-checked changes against the supplied build exchange.
- Verified that every current plugin source file is byte-for-byte identical to the supplied 1.0.4 archive.
- Verified that each historical source folder matches its original archive and each copied release ZIP has the same SHA-256 checksum as the supplied file.
- Read all current PHP, JavaScript, CSS and JSON files. No credentials, access tokens, recipient email addresses, customer records, database connection details or server-side contact-submission endpoints were found in the five source files. This is a scoped source review, not a security certification.
- The sole external asset URL in the JSON model points to the public SimpliPhi logo hosted on UNEO MEDIA.
- Excluded the private build conversation and engineering workbook from the publishing kit.

## Calculation checks run

Command: `node --test tests/calculator.test.cjs`

Runtime: Node.js 24.24.0. Result: **12 tests passed; 0 failed**.

Coverage: zero inputs, normalized preset/custom defaults, mixed loads, fractional-hour runtimes, custom loads, simultaneous watt draw, 120/240 V current, exact capacity multiples, and immediately below/above battery-rounding boundaries. Blank custom wattages are normalized to zero before calling the calculation function, matching the browser input reader's contract.

These tests were added during repository preparation and exercise the unchanged production calculation function. They are separate from the six tests mentioned in the original build conversation; those original test files were not supplied.

## Limits

No PHP runtime was available for a PHP syntax or WordPress execution check in this preparation environment. No fresh browser UI, screen-reader, live-site performance, contact-form interaction or WordPress compatibility test was run for this package. The workbook was not re-opened or recalculated in an Excel engine during this preparation. Deployment of version 1.0.4 is reported by the project owner.

The code contains input labels, validation feedback, focus handling, scoped styles and conditional enqueue logic. Those source features are not claims of a complete accessibility audit or measured zero performance impact.
