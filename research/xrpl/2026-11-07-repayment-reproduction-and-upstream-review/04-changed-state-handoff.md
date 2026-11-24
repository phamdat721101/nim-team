# Changed-state handoff

New upstream evidence: issue3612 already owns the docs default-field audit, SDK3534 is still open, and its pinned source contains the complete repayment scenario. The Loan docs patch now includes per-field zero-default descriptions and is framed as a partial contribution toward3612.

Added native-node capture instrumentation and exact reproduction instructions. Both patch application checks and TypeScript syntax validation can run without Docker or a native node. They do not establish integration success.

Execution state: no native node was found; Docker was explicitly excluded; local SDK4.6.0 lacks a required current export. No real node fixtures or integration receipts were produced. Synthetic examples remain unchanged. No dependency install, upstream write, product edit or procedure activation occurred.

Remaining execution input: an existing isolated native rippled endpoint/binary and a prepared pinned SDK checkout. Once supplied, run the exact isolated integration scenario, retain all node responses and Jest results, then replace synthetic examples only after evidence validation.

Proposed reusable learning: search default-field terminology and synonyms across existing issues before assuming a contribution is unclaimed; verify current SDK export capability separately from the existence of older loan models. Owner approval is required before turning this proposal into a rule.
