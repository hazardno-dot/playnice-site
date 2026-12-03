import assert from "node:assert/strict";
import {createRequestGate,mergeEditorRevision,scopedRows} from "../src/editorRaceGuard.mjs";
const gate=createRequestGate(),old=gate.begin(),latest=gate.begin();assert.equal(old(),false);assert.equal(latest(),true);gate.invalidate();assert.equal(latest(),false);
const baseline={a:{caption:"original"},b:{caption:"old"}},local={a:{caption:"edited"},b:{caption:"old"}},incoming={a:{caption:"remote"},b:{caption:"new"}};
assert.deepEqual(mergeEditorRevision(local,baseline,incoming),{a:{caption:"edited"},b:{caption:"new"}});
assert.deepEqual(scopedRows([{thread_id:"a"},{thread_id:"b"}],"b"),[{thread_id:"b"}]);
assert.deepEqual(scopedRows([{thread_id:"a"}],""),[]);
console.log("PASS editor revision preservation, request generation and conversation isolation");
