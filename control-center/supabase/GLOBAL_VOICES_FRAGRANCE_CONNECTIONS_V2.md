# Fragrance Connections V2 — implementation / release order

- Draft SQL: global_voices_fragrance_connections_v2_DRAFT.sql. Not applied by this commit.
- Existing RLS, promotion allocation and launch controls remain unchanged.
- Priority 1–100 (1 highest), default 50, stable tie-break by ID. PDP API and UI cap at 3; portrait inventory remains available. Author diversity is an editorial selection responsibility for this pilot, not an automatic ranking override.
- Verification is an administrator attestation, not automated URL/content inspection or a licence. The DB timestamps new attestations and clears unchanged attestations after content/classification changes.
- Apply schema only with all flags OFF, after reviewing existing published records. V2 consumers require the new columns, so deploy schema before preview functional tests and before merge. Old clients are compatible with additive columns but cannot publish unverified records after migration.
- QA: verify draft save, rejected unverified publish, explicit verification, re-verification on URL/product/platform changes, ordering and cap with four or more entries, hidden/unpublished exclusion, RLS with anon and non-admin roles, all flags OFF, desktop/mobile EN/SR, existing promotion quota. Use rollback transactions or isolated test data; never enable public flags for testing.
- No public launch, commercial agreement or pilot links are created by this commit.
