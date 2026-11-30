import {signatureRecord,restoreSignatureRows} from "./signatureBulkStorage.mjs";
const FORMAT="playnice-signature-bulk-backup";
const MAX_PACKAGE=100000000;
async function encode(blob){
 const bytes=new Uint8Array(await blob.arrayBuffer());let s="";
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(s);
}
function decode(value,limit){
 if(typeof value!=="string"||!value.length||value.length>Math.ceil(limit/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(value)||value.length%4!==0)throw Error("Invalid backup image encoding.");
 const raw=atob(value);
 if(raw.length>limit)throw Error("Backup image exceeds size limit.");
 return new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:"image/webp"});
}
async function dimensions(blob,size){
 const url=URL.createObjectURL(blob);
 try{const img=new Image();img.src=url;await img.decode();if(img.naturalWidth!==size||img.naturalHeight!==size)throw Error("Backup image has incorrect dimensions.");}finally{URL.revokeObjectURL(url);}
}
export async function exportSignaturePackage(rows){
 const records=[];
 for(const [slug,row] of Object.entries(rows)){
   const {blob,thumbnail,...record}=signatureRecord(slug,row);
   records.push({...record,blob:blob?await encode(blob):null,thumbnail:thumbnail?await encode(thumbnail):null});
 }
 return new Blob([JSON.stringify({format:FORMAT,version:1,records})],{type:"application/json"});
}
export async function importSignaturePackage(file,catalog){
 if(!file||file.size>MAX_PACKAGE)throw Error("Backup is missing or exceeds 100 MB.");
 const pkg=JSON.parse(await file.text());
 if(pkg.format!==FORMAT||pkg.version!==1||!Array.isArray(pkg.records)||pkg.records.length>1000)throw Error("Unsupported Signature backup.");
 const seen=new Set(),out=[],allowed=new Map(catalog.map(p=>[p.slug,p.image]));
 for(const row of pkg.records){
   if(!row||typeof row.slug!=="string"||seen.has(row.slug))throw Error("Duplicate or invalid backup product.");
   seen.add(row.slug);
   if(!allowed.has(row.slug)||allowed.get(row.slug)!==row.sourcePath)continue;
   if(row.version!==1||!["approved","generated","review","error"].includes(row.status))throw Error("Unsupported backup record.");
   const record={slug:row.slug,version:1,sourcePath:row.sourcePath,status:row.status,config:row.config,color:row.color,reduced:row.reduced,error:row.error,updatedAt:row.updatedAt};
   if(row.status!=="error"){
     record.blob=decode(row.blob,500000);record.thumbnail=decode(row.thumbnail,30000);
     await dimensions(record.blob,600);await dimensions(record.thumbnail,320);
   }
   out.push(record);
 }
 if(restoreSignatureRows(out,catalog).length!==out.length)throw Error("Backup validation failed.");
 return {records:out,skipped:pkg.records.length-out.length};
}
