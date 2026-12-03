async function encode(blob){
 const bytes=new Uint8Array(await blob.arrayBuffer());let s="";
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(s);
}
async function request(token,body){
 let response;
 try{response=await fetch("/api/bulk-signature-apply",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify(body)});}catch(e){throw Error("Network request failed. Check connection and retry; the same Signature update can recover its existing draft PR.");}
 const raw=await response.text();let data;
 try{data=JSON.parse(raw);}catch{throw Error("Server returned HTTP "+response.status+" without a JSON response. Retry after checking deployment logs.");}
 if(!response.ok)throw Error(data.error||"Bulk apply request failed.");
 return data;
}
export async function prepareBulkSignature(token,plan,onProgress){
 const start=await request(token,{action:"begin"});
 const receipts=[];
 for(const chunk of plan.chunks){
  const items=await Promise.all(chunk.map(async p=>({slug:p.slug,sourcePath:p.sourcePath,main:await encode(p.blob),thumb:await encode(p.thumbnail)})));
  const result=await request(token,{action:"prepare",...start,items});
  if(!Array.isArray(result.receipts)||result.receipts.length!==chunk.length)throw Error("Incomplete preparation response.");
  receipts.push(...result.receipts);
  onProgress(receipts.length);
 }
 return {...start,receipts};
}
export function finalizeBulkSignature(token,prepared){return request(token,{action:"finalize",...prepared});}

export async function createHdPreview(token,slug,blob){return request(token,{action:"publish-hd-preview",slug,hd:await encode(blob)});}

export async function signatureUpdatePayload(slug,blob,thumbnail,hd){return {slug,main:await encode(blob),thumb:await encode(thumbnail),...(hd?{hd:await encode(hd)}:{})};}
export function inspectSignatureUpdate(token,payload){return request(token,{action:"inspect-signature-update",...payload});}
export function publishSignatureUpdate(token,payload,proof){return request(token,{action:"publish-signature-preview",...payload,proof});}

export function readSignatureRelease(token,slug,publication){return request(token,{action:"signature-release-status",slug,pr:publication.pr,branch:publication.branch});}
