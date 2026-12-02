import assert from "node:assert/strict";
import { analyzeSignaturePixels, signatureLayout, recolorDecantPixels, SIGNATURE_DEFAULTS } from "../src/signatureImageEngine.mjs";

const w=600,h=600;
const pixels=new Uint8ClampedArray(w*h*4);
for(let y=80;y<510;y++) for(let x=210;x<390;x++){
  const i=(y*w+x)*4; pixels.set([35,100,160,255],i);
}
const analysis=analyzeSignaturePixels(pixels,w,h);
assert.deepEqual(analysis.bounds,{x:210,y:80,width:180,height:430});
assert.ok(parseInt(analysis.color.slice(5,7),16)>parseInt(analysis.color.slice(1,3),16));
const layout=signatureLayout(analysis.bounds,w,h,0.25);
assert.deepEqual(layout.original,{x:0,y:0,width:600,height:600});
assert.equal(layout.decant.x,398);
assert.equal(layout.decant.y+layout.decant.height,510);
assert.equal(layout.decant.height,430*SIGNATURE_DEFAULTS.ratio);
assert.equal(layout.reduced,false);
const adjusted=signatureLayout(analysis.bounds,w,h,0.25,{ratio:0.4,gap:12,bottomOffset:5});
assert.equal(adjusted.decant.x,402);
assert.equal(adjusted.decant.y+adjusted.decant.height,515);
const fits=signatureLayout({x:40,y:100,width:500,height:350},w,h,0.25);
assert.equal(fits.reduced,false);
assert.equal(fits.decant.height,350*SIGNATURE_DEFAULTS.ratio);
const wide=signatureLayout({x:50,y:100,width:500,height:350},w,h,0.25);
assert.equal(wide.reduced,true);
assert.equal(wide.decant.height,160);
assert.equal(wide.decant.y+wide.decant.height,450);
assert.ok(wide.decant.x+wide.decant.width<=600);
assert.throws(()=>signatureLayout({x:0,y:100,width:590,height:400},w,h,0.25),/Insufficient space/);
assert.throws(()=>analyzeSignaturePixels(new Uint8ClampedArray(16),2,2),/empty/);
assert.throws(()=>analyzeSignaturePixels(new Uint8ClampedArray(16).fill(255),2,2),/Transparent/);
console.log("PASS signature geometry, palette, original preservation and guardrails");

const sw=20,sh=100,master=new Uint8ClampedArray(sw*sh*4);
for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){master.set(y<33?[22,22,22,255]:y>=39&&y<89?[230,190,100,255]:[180,180,180,255],(y*sw+x)*4);}
const sample=(arr,x,y)=>Array.from(arr.slice((y*sw+x)*4,(y*sw+x)*4+4));
const untouched=master.slice();recolorDecantPixels(untouched,sw,sh,{});assert.deepEqual(untouched,master);
const tinted=master.slice();recolorDecantPixels(tinted,sw,sh,{capColor:"#b0b0b0",liquidColor:"#a0c8e0"});
assert.notDeepEqual(sample(tinted,10,15),sample(master,10,15));
assert.notDeepEqual(sample(tinted,10,60),sample(master,10,60));
assert.deepEqual(sample(tinted,10,35),sample(master,10,35));
assert.deepEqual(sample(tinted,10,96),sample(master,10,96));
const capOnly=master.slice();recolorDecantPixels(capOnly,sw,sh,{capColor:"#b0b0b0"});assert.deepEqual(sample(capOnly,10,60),sample(master,10,60));
const liquidOnly=master.slice();recolorDecantPixels(liquidOnly,sw,sh,{liquidColor:"#a0c8e0"});assert.deepEqual(sample(liquidOnly,10,15),sample(master,10,15));
console.log("PASS optional decant color masks and unchanged default");
