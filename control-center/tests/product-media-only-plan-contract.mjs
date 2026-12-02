import assert from "node:assert/strict";
import {productMediaPlan} from "../lib/product-media-plan.mjs";
const slug="afnan-turathi-blue",base="playnice-site/public/products/";
const files=[base+slug+".png",base+"thumbs/"+slug+".webp",base+"signature/"+slug+".webp",base+"signature/thumbs/"+slug+".webp"];
const stage={branch:"cc-product-media-stage-"+slug+"-202611302017",baseSha:"a".repeat(40),files};
assert.deepEqual(productMediaPlan(slug,null),[]);
assert.deepEqual(productMediaPlan(slug,stage),files);
assert.deepEqual(productMediaPlan(slug,{...stage,files:files.slice(0,2)}),files.slice(0,2));
assert.throws(()=>productMediaPlan(slug,{...stage,files:files.slice(0,3)}));
assert.throws(()=>productMediaPlan(slug,{...stage,branch:"main"}));
assert.throws(()=>productMediaPlan(slug,{...stage,files:[...files.slice(0,3),files[2]]}));
console.log("PASS media-only staging path contract");

const hd=[...files,base+"signature/hd/"+slug+".webp"];
assert.deepEqual(productMediaPlan(slug,{...stage,files:hd}),hd);
assert.throws(()=>productMediaPlan(slug,{...stage,files:[...files,"/unrelated.webp"]}));
