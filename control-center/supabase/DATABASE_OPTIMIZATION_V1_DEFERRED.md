# Package 06 — CLOSED / DEFERRED

Decision 2026-12-04: no production SQL, no merge of this experimental branch. All four SQL files are research drafts, not approved migrations. Keep branch for future reference.

- Inventory aggregation: production read-only equivalence 128/128; synthetic 7/7; partial aggregate benchmark 799 to 4 shared hits, 1.800 to 0.463 ms; full RPC not benchmarked.
- Snapshot: exact JSON equality for 157 events, 61 orders, 140 items; seven boundary predicate tests passed, not full RPC integration. Old SQL timings 5.958/6.018/6.104 ms, new 7.533/27.981/5.610 ms; shared hits 101 to 33. No reliable speed improvement. Do not deploy.
- Draft audit index candidate: 766 rows, 702 filtered, existing table small. No index created. HypoPG unavailable. Cart index not pursued.
- Revisit only upon measured user-visible latency, load or materially increased data volume. No production database mutations made.
