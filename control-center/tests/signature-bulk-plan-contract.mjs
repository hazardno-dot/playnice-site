import assert from "node:assert/strict";
import {signatureBatchPlan} from "../src/signatureBulkPlan.mjs";
const blob=new Blob([new Uint8Array(500000)],{type:"image/webp"});
const thumbnail=new Blob([new Uint8Array(30000)],{type:"image/webp"});
const rows=Object.fromEntries(Array.from({length:11},(_,i)=>["product-"+i,{sourcePath:"/products/product-"+i+".png",status:i===10?"generated":"approved",blob,thumbnail}]));
const plan=signatureBatchPlan(rows);
assert.equal(plan.products,10);
assert.equal(plan.files,20);
assert.equal(plan.chunks.length,3);
assert.ok(plan.chunks.every(c=>c.length<=4));
assert.throws(()=>signatureBatchPlan({"bad":{...rows["product-0"],thumbnail:null}}));
assert.throws(()=>signatureBatchPlan({"../bad":rows["product-0"]}));
console.log("PASS approved-only Signature upload plan and bounded request sizes");

for(const sourcePath of ["/products/thomas-kosmala-no-8-tonic-vert.webp","/products/Bois-Impérial.png","/products/L'Homme.jpeg","/products/Example.jpg"]){assert.equal(signatureBatchPlan({"test-product":{...rows["product-0"],sourcePath}}).files,2);}
for(const sourcePath of ["/products/../test.webp","/products/sub/test.png","/products/test.svg","https://example.com/test.png"]){assert.throws(()=>signatureBatchPlan({"test-product":{...rows["product-0"],sourcePath}}));}
