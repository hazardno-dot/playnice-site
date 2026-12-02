export function productMediaPlan(slug,stage){
  if(!stage)return [];
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error("Invalid product slug.");
  const prefix="cc-product-media-stage-"+slug+"-";
  if(typeof stage.branch!=="string" || !stage.branch.startsWith(prefix) || !/^\d{12}$/.test(stage.branch.slice(prefix.length)) || !/^[a-f0-9]{40}$/i.test(stage.baseSha||""))throw new Error("Invalid media staging metadata.");
  const base="playnice-site/public/products/";
  const required=[base+slug+".png",base+"thumbs/"+slug+".webp"];
  const signature=[base+"signature/"+slug+".webp",base+"signature/thumbs/"+slug+".webp"];
  const files=stage.files;
  if(!Array.isArray(files))throw new Error("Invalid media file list.");
  const expected=files.length===5?[...required,...signature,base+"signature/hd/"+slug+".webp"]:files.length===4?[...required,...signature]:required;
  if(files.length!==expected.length || new Set(files).size!==expected.length || expected.some(p=>!files.includes(p)))throw new Error("Incomplete or unexpected media files.");
  return expected;
}
