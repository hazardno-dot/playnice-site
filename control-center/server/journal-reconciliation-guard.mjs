import { stableJson } from "./journal-apply-engine.mjs";
export const JOURNAL_FIELDS=["id","article_id","payload","created_by","created_at","updated_at","review_status","reviewed_at","reviewed_by","approved_payload","baseline_snapshot","prepared_at","prepared_by","apply_branch","apply_pr_number","apply_created_at","apply_created_by"];
const jsonFields=new Set(["payload","approved_payload","baseline_snapshot"]);
const sha=/^[a-f0-9]{40}$/;
export function validateJournalRevision(d){
  if(!d||JOURNAL_FIELDS.some(k=>!Object.hasOwn(d,k))||!d.id||!Number.isSafeInteger(d.article_id)||d.article_id<1||!d.created_at||!d.updated_at||!d.prepared_at||!d.apply_created_at||!d.apply_branch||!Number.isSafeInteger(d.apply_pr_number)||d.apply_pr_number<1||d.review_status!=="approved"||!d.approved_payload||Number(d.approved_payload.id)!==d.article_id)return false;
  return stableJson(d.payload)===stableJson(d.approved_payload);
}
export function journalRevisionDeleteQuery(d){
  if(!validateJournalRevision(d))throw Error("Invalid Journal revision");
  const q=new URLSearchParams();
  const quote=v=>'"'+String(v).replaceAll("\\","\\\\").replaceAll('"','\\"')+'"';
  for(const k of JOURNAL_FIELDS){const v=d[k];q.set(k,v===null?"is.null":"eq."+quote(jsonFields.has(k)?JSON.stringify(v):v));}
  q.set("select","id,article_id");
  return "/rest/v1/journal_drafts?"+q.toString();
}
export function journalMediaPath(d){
  const stage=d.approved_payload?.mediaStage;
  if(!stage)return null;
  const path="/journal/article"+d.article_id+".webp";
  const file="playnice-site/public"+path;
  if(stage.assetPath!==path||stage.file!==file||d.approved_payload.image!==path||!new RegExp("^cc-journal-media-stage-"+d.article_id+"-[0-9]{12}$","i").test(stage.branch||""))throw Error("Invalid staged Journal image identity");
  return file;
}
export function journalMediaMatches(prAsset,liveAsset){
  return prAsset?.type==="file"&&liveAsset?.type==="file"&&sha.test(prAsset.sha||"")&&prAsset.sha===liveAsset.sha&&prAsset.size>0&&liveAsset.size>0;
}
