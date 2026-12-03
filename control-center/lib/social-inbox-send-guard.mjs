import { createHash } from "node:crypto";
export function replyFingerprint(text){
  return createHash("sha256").update(String(text).trim(),"utf8").digest("hex");
}
export async function claimReply(fetchRest, claim){
  const res=await fetchRest("/rest/v1/social_inbox_send_attempts",{
    method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=representation"},body:JSON.stringify(claim)
  });
  if(!res.ok){
    let error;try{error=await res.json();}catch{}
    return {claimed:false,reason:res.status===409&&error?.code==="23505"?"duplicate_or_unresolved":"guard_unavailable"};
  }
  let rows;try{rows=await res.json();}catch{return {claimed:false,reason:"guard_unavailable"};}
  if(!Array.isArray(rows)||rows.length!==1)return {claimed:false,reason:rows?.length===0?"duplicate_or_unresolved":"guard_unavailable"};
  if(rows[0]?.id!==claim.id||rows[0]?.state!=="claimed")return {claimed:false,reason:"guard_unavailable"};
  return {claimed:true};
}
export async function recordReplyOutcome(fetchRest,id,state,messageId=null){
  const q=new URLSearchParams({id:"eq."+id,state:"eq.claimed",select:"id,state"});
  const res=await fetchRest("/rest/v1/social_inbox_send_attempts?"+q,{
    method:"PATCH",headers:{Prefer:"return=representation"},
    body:JSON.stringify({state,meta_message_id:messageId,completed_at:new Date().toISOString()})
  });
  if(!res.ok)return false;
  const rows=await res.json();
  return Array.isArray(rows)&&rows.length===1&&rows[0]?.id===id&&rows[0]?.state===state;
}
