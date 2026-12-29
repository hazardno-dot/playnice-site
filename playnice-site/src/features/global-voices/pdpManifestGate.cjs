// Deployment allowlist: runtime may validate or revoke, never introduce new PDP entries.
function seedFor(slug,source){
 const rows=source?.version===1&&Object.prototype.hasOwnProperty.call(source.products||{},slug)?source.products[slug]:null;
 return Array.isArray(rows)?rows.filter(r=>r&&r.productSlug===slug&&typeof r.id==="string"&&typeof r.creatorId==="string").slice(0,3):[];
}
function gatePdpRows(slug,rows,source){
 const byId=new Map((Array.isArray(rows)?rows:[]).filter(r=>r&&typeof r.id==="string").map(r=>[r.id,r]));
 return seedFor(slug,source).flatMap(seed=>{
  const row=byId.get(seed.id);
  return row&&row.creatorId===seed.creatorId&&row.productSlug===slug&&row.platform===seed.platform&&row.contentType===seed.contentType&&row.placementType===seed.placementType?[row]:[];
 });
}
module.exports={seedFor,gatePdpRows};
