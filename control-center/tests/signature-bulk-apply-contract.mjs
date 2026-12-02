import assert from "node:assert/strict";
import fs from "node:fs";
const server=fs.readFileSync("control-center/server/bulk-signature-apply.js","utf8");
assert.ok(server.includes('admin_users?user_id=eq.'));
assert.ok(server.includes('verified(r,item.proof)'));
assert.ok(server.includes('main.head!==session.base'));
assert.ok(server.includes('draft:true'));
assert.ok(server.includes('base_tree:main.tree,tree:entries'));
assert.ok(server.includes('prefix+"signature/"+slug+".webp"'));
assert.ok(server.includes('prefix+"signature/thumbs/"+slug+".webp"'));
assert.ok(!server.includes('method:"PUT"'));
console.log("PASS bulk Signature apply structural safeguards");

assert.ok(server.includes('image(body.hd,1200,200000)'));
assert.ok(server.includes('signaturePaths(slug).every(p=>main.paths.has(p))'));
assert.ok(server.includes('prefix+"signature/hd/"+slug+".webp"'));

assert.ok(server.includes('action==="publish-signature-preview"'));
assert.ok(server.includes('main.paths.has(hdPath)&&!body.hd&&changed.some'));
assert.ok(server.includes('inspect-signature-update'));
assert.ok(server.includes('main.paths.get(x.path)!==x.sha'));
assert.ok(server.includes('verified(plan,body.proof)'));
assert.ok(server.includes('image(body.main,600,500000),image(body.thumb,320,30000)'));
