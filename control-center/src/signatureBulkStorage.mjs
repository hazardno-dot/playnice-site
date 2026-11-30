const DB="playnice-signature-bulk-v1",STORE="results";
function openDb(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB,1);
    request.onupgradeneeded=()=>request.result.createObjectStore(STORE,{keyPath:"slug"});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error("Cannot open local storage."));
    request.onblocked=()=>reject(new Error("Local storage upgrade blocked by another tab."));
  });
}
async function transact(mode,action){
  const db=await openDb();
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,mode);
    let request;
    tx.oncomplete=()=>resolve(request.result);
    tx.onerror=()=>reject(tx.error||new Error("Local storage transaction failed."));
    tx.onabort=()=>reject(tx.error||new Error("Local storage transaction aborted."));
    request=action(tx.objectStore(STORE));
  });}finally{db.close();}
}
export function signatureRecord(slug,row){
  const {url,thumbUrl,...data}=row;
  return {...data,slug,version:1,updatedAt:new Date().toISOString()};
}
export function saveSignatureRow(slug,row){return transact("readwrite",store=>store.put(signatureRecord(slug,row)));}
export function loadSignatureRows(){return transact("readonly",store=>store.getAll());}
export function restoreSignatureRows(records,catalog){
  const paths=new Map(catalog.map(p=>[p.slug,p.image]));
  return records.filter(r=>r.version===1&&paths.has(r.slug)&&r.sourcePath===paths.get(r.slug)&&["generated","review","approved","error"].includes(r.status)&&(r.status==="error"||(r.blob instanceof Blob&&r.thumbnail instanceof Blob&&r.blob.type==="image/webp"&&r.thumbnail.type==="image/webp"&&r.blob.size>0&&r.thumbnail.size>0&&r.blob.size<=500000&&r.thumbnail.size<=30000)));
}

export async function importMissingSignatureRows(records){
 const db=await openDb();
 try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,"readwrite"),store=tx.objectStore(STORE);
   let added=0,skipped=0;
   tx.oncomplete=()=>resolve({added,skipped});
   tx.onerror=()=>reject(tx.error||new Error("Backup import failed."));
   tx.onabort=()=>reject(tx.error||new Error("Backup import aborted."));
   for(const row of records){
     const req=store.get(row.slug);
     req.onsuccess=()=>{if(req.result){skipped++;return;}store.add(row);added++;};
   }
 });}finally{db.close();}
}

export function generatedApprovalCandidates(records,catalog){
 return restoreSignatureRows(records,catalog).filter(r=>r.status==="generated"&&!r.reduced);
}
export async function approveGeneratedSignatureRows(catalog,expectedSlugs){
 const db=await openDb();
 try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,"readwrite"),store=tx.objectStore(STORE);
   let updated=[],failure;
   tx.oncomplete=()=>resolve(updated);
   tx.onerror=()=>reject(tx.error||new Error("Bulk approval failed."));
   tx.onabort=()=>reject(failure||tx.error||new Error("Bulk approval aborted."));
   const request=store.getAll();
   request.onsuccess=()=>{
     const candidates=generatedApprovalCandidates(request.result,catalog);
     const expected=new Set(expectedSlugs);
     if(candidates.length!==expected.size||candidates.some(r=>!expected.has(r.slug))){
       failure=new Error("Local results changed. Reload and review before approving.");tx.abort();return;
     }
     updated=candidates.map(r=>signatureRecord(r.slug,{...r,status:"approved"}));
     for(const row of updated)store.put(row);
   };
 });}finally{db.close();}
}
