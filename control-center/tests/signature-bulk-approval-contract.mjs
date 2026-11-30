import assert from "node:assert/strict";
import {generatedApprovalCandidates,signatureRecord} from "../src/signatureBulkStorage.mjs";
const catalog=["one","two","three","four","five","six"].map(slug=>({slug,image:"/products/"+slug+".png"}));
const blob=new Blob(["test"],{type:"image/webp"});
const records=catalog.map((p,i)=>signatureRecord(p.slug,{sourcePath:p.image,status:["generated","approved","review","error","generated","generated"][i],blob,thumbnail:i===5?null:blob,reduced:i===4}));
assert.deepEqual(generatedApprovalCandidates(records,catalog).map(r=>r.slug),["one"]);
assert.equal(generatedApprovalCandidates(records,[]).length,0);
console.log("PASS bulk approval excludes approved, review, error, reduced and incomplete pairs");
