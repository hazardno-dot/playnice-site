import { createHash } from "node:crypto";
import { stableJson } from "./note-apply-engine.mjs";
export const PRODUCT_FIELDS = ["id","product_slug","payload","created_by","created_at","updated_at","review_status","reviewed_at","reviewed_by","baseline_snapshot","approved_payload","prepared_at","prepared_by","apply_branch","apply_pr_number","apply_created_at","apply_created_by","preview_verified_at","preview_verified_by","published_at","published_by","published_commit_sha","published_pr_number"];
export const ARCHIVE_FIELDS = ["product_slug","payload","approved_payload","baseline_snapshot","apply_branch","apply_pr_number","preview_verified_at","published_at","published_commit_sha"];
const jsonFields = new Set(["payload","approved_payload","baseline_snapshot"]);
export function validateProductRevision(d) {
  if (!d || PRODUCT_FIELDS.some(k=>!Object.hasOwn(d,k)) || !d.id || !d.created_at || !d.updated_at || !d.prepared_at || !d.apply_created_at || !d.apply_branch || !Number.isSafeInteger(d.apply_pr_number) || d.apply_pr_number<1 || d.review_status!=="approved" || d.published_at || !d.approved_payload || !d.baseline_snapshot) return false;
  return stableJson(d.payload)===stableJson(d.approved_payload);
}
export function productRevisionDeleteQuery(d) {
  if (!validateProductRevision(d)) throw Error("Invalid Product revision");
  const q=new URLSearchParams();
  const quote=v=>'"'+String(v).replaceAll("\\","\\\\").replaceAll('"','\\"')+'"';
  for(const k of PRODUCT_FIELDS){const v=d[k];q.set(k,v===null?"is.null":"eq."+quote(jsonFields.has(k)?JSON.stringify(v):v));}
  q.set("select","id,product_slug");
  return "/rest/v1/product_drafts?"+q.toString();
}
// Deterministic UUIDv8 in a versioned application namespace. Existing PK
// serializes concurrent inserts from this handler without a DB migration.
export function archiveId(repo,pr){
  if(!Number.isSafeInteger(pr)||pr<1)throw Error("Invalid PR identity");
  const b=createHash("sha256").update("playnice:publish-history:v1:"+repo+":"+pr).digest().subarray(0,16);
  b[6]=(b[6]&15)|128;b[8]=(b[8]&63)|128;
  const h=b.toString("hex");return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join("-");
}
export function archiveMatches(row,expected){
  return ARCHIVE_FIELDS.every(k=>{
    if(!Object.hasOwn(row,k))return false;
    if(jsonFields.has(k))return stableJson(row[k])===stableJson(expected[k]);
    if(k==="published_at"||k==="preview_verified_at"){
      if(row[k]===null||expected[k]===null)return row[k]===expected[k];
      return Number.isFinite(Date.parse(row[k]))&&Date.parse(row[k])===Date.parse(expected[k]);
    }
    return row[k]===expected[k];
  });
}
