export const ACTION_BY_CHANNEL = Object.freeze({instagram_feed:"test_instagram_feed_published",instagram_story:"test_instagram_story_published",facebook:"test_facebook_published"});
export const RECONCILE_FIELDS = ["id","source_id","status","channels","updated_at","published_at","scheduled_for","approved_at","approved_content","draft_content","payload","media","execution_token","execution_lease_until"];
const JSON_FIELDS = new Set(["approved_content","draft_content","payload","media"]);
export function publicationEvidence(event,rows){
  const channels=event.channels;
  if(!Array.isArray(channels)||!channels.length||channels.some(c=>!Object.hasOwn(ACTION_BY_CHANNEL,c)))return null;
  if(!event.source_id||!event.updated_at||event.execution_token||event.execution_lease_until)return null;
  if(!["draft","ready","scheduled","cancelled"].includes(event.status)||event.published_at)return null;
  const matches=[];
  for(const channel of new Set(channels)){
    const candidates=rows.filter(r=>r.social_event_id===event.id&&r.action===ACTION_BY_CHANNEL[channel]&&r.details?.channel===channel&&String(r.details?.source_id||"")===String(event.source_id)&&String(r.details?.post_id||"").trim()&&Number.isFinite(Date.parse(r.created_at)));
    if(!candidates.length)return null;
    const newest=candidates.reduce((a,b)=>Date.parse(a.created_at)>=Date.parse(b.created_at)?a:b);
    if(event.approved_at&&Date.parse(newest.created_at)<Date.parse(event.approved_at))return null;
    matches.push(newest);
  }
  return {publishedAt:matches.map(r=>r.created_at).reduce((a,b)=>Date.parse(a)>=Date.parse(b)?a:b)};
}
export function reconcilePatchQuery(event){
  if(RECONCILE_FIELDS.some(k=>!Object.hasOwn(event,k)))throw Error("Incomplete Social revision");
  const quote=v=>'"'+String(v).replaceAll("\\","\\\\").replaceAll('"','\\"')+'"';
  const q=new URLSearchParams();
  for(const k of RECONCILE_FIELDS){
    const v=event[k];
    if(v===null)q.set(k,"is.null");
    else if(k==="channels")q.set(k,"eq."+quote("{"+v.map(quote).join(",")+"}"));
    else q.set(k,"eq."+quote(JSON_FIELDS.has(k)?JSON.stringify(v):v));
  }
  q.set("select","id,status,published_at");
  return "/rest/v1/social_events?"+q.toString();
}
