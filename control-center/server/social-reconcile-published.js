import { RECONCILE_FIELDS, publicationEvidence, reconcilePatchQuery } from "./social-reconciliation-guard.mjs";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const json = (res, status, body) => res.status(status).json(body);

async function safeJson(response) {
  const text = await response.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return null; }
}

async function supabaseFetch(path, token, init = {}) {
  return fetch(`${SUPABASE_URL}${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init.headers || {}),
    },
  });
}

async function requireAdmin(req) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return { error: "Missing admin session.", status: 401 };
  const response = await supabaseFetch("/rest/v1/admin_users?select=user_id&limit=1", token);
  const rows = await safeJson(response);
  if (!response.ok || !Array.isArray(rows) || !rows[0]?.user_id) return { error: "This account is not authorized.", status: 403 };
  return { token, user: { id: rows[0].user_id } };
}

const ACTIONS = new Set([
  "test_instagram_feed_published",
  "test_instagram_story_published",
  "test_facebook_published",
]);

export default async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
  if (!SUPABASE_URL || !SUPABASE_KEY) return json(res, 500, { error: "Server configuration is incomplete." });

  try {
    const auth = await requireAdmin(req);
    if (auth.error) return json(res, auth.status, { error: auth.error });

    const eventsRes = await supabaseFetch("/rest/v1/social_events?select="+RECONCILE_FIELDS.join(",")+"&status=in.(draft,ready,scheduled,cancelled)&order=updated_at.desc,id.asc&limit=100", auth.token);
    const events = await safeJson(eventsRes);
    if (!eventsRes.ok || !Array.isArray(events)) throw new Error("Could not load active Social events.");
    let reconciled = 0, deferred = 0;
    // Bounded batches, with pagination of relevant audit evidence. Never
    // treat a failed or truncated audit read as proof of publication.
    for(let i=0;i<events.length;i+=20){
      const batch=events.slice(i,i+20);
      const ids=batch.map(e=>e.id);
      if(ids.some(id=>!/^[a-f0-9-]{36}$/i.test(id))){deferred+=batch.length;continue;}
      const evidence=[];
      let complete=false;
      for(let page=0;page<10;page++){
        const auditRes=await supabaseFetch(`/rest/v1/social_audit_log?social_event_id=in.(${ids.join(",")})&action=in.(${[...ACTIONS].join(",")})&select=id,social_event_id,action,details,created_at&order=id.asc&limit=200&offset=${page*200}`,auth.token);
        const rows=await safeJson(auditRes);
        if(!auditRes.ok||!Array.isArray(rows))break;
        evidence.push(...rows);
        if(rows.length<200){complete=true;break;}
      }
      if(!complete){deferred+=batch.length;continue;}
      const byId=new Map();
      for(const row of evidence){if(!byId.has(row.social_event_id))byId.set(row.social_event_id,[]);byId.get(row.social_event_id).push(row);}
      for(const event of batch){
        const proof=publicationEvidence(event,byId.get(event.id)||[]);
        if(!proof)continue;
        const publishedAt=proof.publishedAt;
        const patchRes=await supabaseFetch(reconcilePatchQuery(event),auth.token,{
          method:"PATCH",headers:{Prefer:"return=representation"},
          body:JSON.stringify({ status: "published", published_at:publishedAt, scheduled_for:null })
        });
        const changed=await safeJson(patchRes);
        if(!patchRes.ok||!Array.isArray(changed)||changed.length!==1||changed[0]?.id!==event.id||changed[0]?.status!=="published"){deferred++;continue;}
        reconciled++;
        await supabaseFetch("/rest/v1/social_audit_log",auth.token,{
          method:"POST",
          body:JSON.stringify({social_event_id:event.id,actor_id:auth.user.id,action:"social_event_reconciled_published",details:{previous_status:event.status,next_status:"published",published_at:publishedAt}})
        });
      }
    }

    return json(res, 200, { ok: true, reconciled, deferred, scanned: events.length });
  } catch (error) {
    return json(res, 400, { error: error?.message || "Could not reconcile Social publishing state." });
  }
}
