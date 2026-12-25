# RepeatCue

[Try RepeatCue](https://alfin.is-a.dev/repeatcue/?lang=en) · [Bahasa Indonesia](https://alfin.is-a.dev/repeatcue/)

A private, browser-only repeat customer report. Download the fictional sample or import a UTF-8 comma, semicolon or tab separated file (5 MB, 50,000 orders, 256 columns). No account, analytics, third-party assets or backend. Download this repository and open index.html for offline use.

## Before importing

Use one row per paid order, in one currency. Exclude refunds, cancellations and unpaid orders yourself. Map a unique order ID, email or phone, YYYY-MM-DD date and a positive order total with at most two decimal places and no grouping separators. Use full contacts stored as text. Inspect guessed columns. This is a generic importer, not a certified integration with any platform.

Identical orders count once. Conflicting IDs are excluded entirely. Invalid and future dates are rejected. Review excluded records by position (first 100 shown). Emails are lowercased. Indonesian 08 numbers become 628. Shared contacts can merge buyers. Different contacts can split one person.

Repeat rate = contacts with two or more distinct orders divided by unique contacts in the file. First-time means one purchase in this file only. Inactivity uses the device date at page load. The ranking displays 200 results and the export includes all matching contacts. Protect downloaded CSVs. Reload to clear the in-memory data.

## Verify

Run node test.cjs and python test.py (Python Playwright with Chrome). Pass a deployed URL to test.py for live checks. MIT.
