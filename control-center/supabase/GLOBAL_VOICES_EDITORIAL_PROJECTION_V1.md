# Global Voices — Editorial projection v1

## Applied state

- Target: `playnice-control-center` (`fsujznyfdrstinqexxgs`).
- The function `gv_internal.sync_public_profile()` was updated in a guarded direct SQL transaction together with the nine private editorial records. No launch flag or publication status was enabled.
- On 2026-12-27, the live function body (`pg_proc.prosrc`) was compared with the repository SQL and matched exactly. SECURITY DEFINER and empty search_path were confirmed; anon and authenticated lack EXECUTE.
- The canonical schema record is `global_voices_editorial_projection_v1.sql`. The SQL statements are unchanged from the reviewed draft; only the status header and filename changed.

## Migration history distinction

The direct SQL transaction did not register a Supabase migration-history entry. The migration list was checked on 2026-12-27; no `global_voices_editorial_projection_v1` entry exists. This document records the applied state without claiming a migration-runner execution or fabricating a version. Do not replay the SQL against the live project merely to obtain a history entry. If formal history reconciliation is required, use the supported Supabase migration-repair workflow after establishing a canonical version and reviewing the complete migration chain.

## Scope and release

The schema change exposes editorialTitle and openingThought only through the existing published-profile projection. No unpublished portrait content is stored in this SQL or documentation. Public launch and editorial permission decisions remain separate. Do not merge the `qa/global-voices-visual-preview-v1` branch.
