# Isolated browser diagnostics V1

The workflow runs the actual Control Center frontend with a synthetic session and fixture responses. It never targets a deployed URL and does not use production credentials or stored login state. All HTTP requests are fulfilled locally or blocked; all WebSockets are intercepted and closed. Service workers are disabled. No test-only authentication bypass is added to the app.

Coverage: start capture, navigate Overview/Products/Hero/Journal/Products/Overview/System, stop and export schema V2 JSON, check module attribution and transitions, collect CDP post-GC snapshots, count blocked write attempts and page errors. Real Realtime delivery, active drafts, editor races, publication, orders, real network timing, and production memory behavior remain outside fixture coverage.

Run locally from control-center with Node 24:
```sh
npm install --no-save --no-package-lock --no-audit --no-fund playwright@1.56.1
npx --no-install playwright install chromium
node diagnostics/isolated-browser.mjs
```

The runner builds into the ordinary local dist directory and writes diagnostics-fixture-report.json. It replaces VITE_* environment variables in its own process, disables dotenv loading and never requires secrets. Use a clean working copy. The report contains aggregate metrics, fixed fixture categories and local capture output, not request bodies or credentials. CI publishes the report as a seven-day artifact and prints a compact result line. A failing run is not grounds to merge.

## Lifecycle stress test
Five identical seven-step navigation cycles. The first is warmup; compare cycles 2–5 against the post-GC checkpoint after cycle 1. Each checkpoint has a fixed 1.5-second settling interval and is captured on Technical Diagnostics before stopping capture. The report stores cold, warmup and stress checkpoints and heuristic trend classification. Growth exceeding absolute/relative thresholds and rising in at least three of four intervals without meaningful decline is flagged for review, not treated as a confirmed leak. Irregular growth above threshold is inconclusive. No numeric memory gate blocks the PR yet; functional assertions, blocked writes, page errors and capture truncation remain hard failures. The capture itself retains bounded diagnostic samples, so it can contribute to observed heap growth. No production performance conclusion follows from the fixture.
