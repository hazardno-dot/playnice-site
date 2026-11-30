export function signatureBatchPlan(rows,{maxBytes=3000000,maxProducts=5}={}){
 const chunks=[];let chunk=[],bytes=0;
 for(const [slug,row] of Object.entries(rows)){
   if(row?.status!=="approved")continue;
   if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||!/^\/products\/[\p{L}\p{M}\p{N}._'’ -]+\.(?:png|webp|jpe?g)$/iu.test(row.sourcePath||"")||row.sourcePath.includes(".."))throw Error("Invalid approved product path.");
   if(!(row.blob instanceof Blob)||!(row.thumbnail instanceof Blob)||row.blob.type!=="image/webp"||row.thumbnail.type!=="image/webp"||!row.blob.size||!row.thumbnail.size||row.blob.size>500000||row.thumbnail.size>30000)throw Error("Invalid approved image pair for "+slug);
   const size=4*Math.ceil(row.blob.size/3)+4*Math.ceil(row.thumbnail.size/3)+2048;
   if(size>maxBytes)throw Error("Approved pair exceeds upload budget.");
   if(chunk.length&&(chunk.length>=maxProducts||bytes+size>maxBytes)){chunks.push(chunk);chunk=[];bytes=0;}
   chunk.push({slug,sourcePath:row.sourcePath,blob:row.blob,thumbnail:row.thumbnail});bytes+=size;
 }
 if(chunk.length)chunks.push(chunk);
 return {chunks,products:chunks.reduce((n,c)=>n+c.length,0),files:chunks.reduce((n,c)=>n+c.length*2,0)};
}
