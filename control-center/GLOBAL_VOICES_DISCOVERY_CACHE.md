# Global Voices Review Discovery — release record
Date: 2026-12-28. Private Control Center functionality; no public launch authorization.

## Workflow
Resolve curated channels, scan uploads by creator/fragrance/all, match catalog names in titles and descriptions, inspect original content, prepare a draft, verify source manually, and save. Fragrance Connections manages independent editorial placement and creator-level Pilot allocation. Deleting a connection requires confirmation, removes only that record, and recalculates reserved products. A creator's promotion policy survives deletion. Successful discovery draft save scrolls to page top. Default language en is editable. Public search is separate, does not create editorial records, and uses signed user/query-bound continuation (15 minutes, five pages per chain, up to 50 results per page). New or replayed searches consume quota; no independent server daily budget.

## Database migrations (already applied; do not reapply)
- 20261227233027 global_voices_discovery_cache — private per-admin page cache, 21-day immutable TTL, hourly cron at minute 17. RLS limits access to the administrator's own pages. No video/audio downloads.
- 20261228160605 global_voices_connection_delete — authenticated administrator-only DELETE policy for fragrance connections.
SQL references in this directory are the already-applied migration definitions.

## Verification
Both Vercel builds passed at 68e6964. User confirmed creator discovery, full archive coverage, global search (223 results across five pages), cache restoration (150 videos), original links, compact inline editor, draft save, deletion/replacement, PDP reservation and final scroll behavior. SQL rollback tests previously confirmed cache access isolation and deletion authorization; production cron latest observed succeeded at 2026-12-28 16:17 UTC. One current draft: Eau D' Erica / sospiro-il-padrino / GPC1h9X3GfM, verified, portrait and PDP selected, Pilot limit 1. Not published.

## Operational limits and follow-up
Cache restores contiguous fresh pages matching channel identity; clear selected cache and rescan for refresh. No incremental refresh. On load failure use session-only mode; on write conflict reload cache before continuing. Concurrent sessions and long-lived cache expiry scenarios have not been exhaustively browser-tested. YouTube metadata does not establish editorial accuracy or rights. Review ongoing API data refresh/deletion requirements for retained editorial metadata and backups before public launch. No public profiles, flags, or content are to be enabled by this merge.
