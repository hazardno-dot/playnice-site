import assert from "node:assert/strict";
import fs from "node:fs";
const runner=fs.readFileSync("control-center/diagnostics/isolated-browser.mjs","utf8");
const workflow=fs.readFileSync(".github/workflows/control-center-browser-diagnostics.yml","utf8");
for(const token of ['envFile:false','serviceWorkers:"block"','context.routeWebSocket','context.route("**/*",fixtureRoute)','HeapProfiler.collectGarbage','Memory.getDOMCounters','Runtime.getHeapUsage','stats.blockedWrites,0','productionConnected:false','report.schemaVersion,2'])assert.ok(runner.includes(token),token);
assert.ok(!runner.includes("route.continue("));
assert.ok(!runner.includes("ws.connectToServer("));
assert.ok(!workflow.includes("secrets."));
assert.ok(workflow.includes("persist-credentials: false"));
console.log("Isolated browser diagnostics safety contracts passed");

for(const token of ['STRESS_CYCLES','NAVIGATION_SEQUENCE','lifecycleTrend(checkpoints)','checkpoints.push','report.droppedSamples,0','report.droppedTransitions,0'])assert.ok(runner.includes(token),token);
assert.ok(workflow.includes("runs-on: ubuntu-24.04"));
