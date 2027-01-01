import { auditSeasonalCampaigns, parseSeasonalCampaigns, renderSeasonalCampaigns } from "../../playnice-site/src/features/seasonal-greeting/seasonalGreetingContract.mjs";
import { randomUUID } from "node:crypto";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const OWNER = "hazardno-dot";
const REPO = "playnice-site";
const KEY = "seasonal-cta";

const CONFIG_PATH = "playnice-site/src/features/seasonal-greeting/seasonalGreeting.generated.js";

const json = (res, status, body) => res.status(status).json(body);

async function readJson(response, label) {
  const text = await response.text();
  try { return text ? JSON.parse(text) : null; }
  catch { throw new Error(`${label} returned a non-JSON response (${response.status}).`); }
}

async function supabaseFetch(path, token, options = {}) {
  return fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
}

async function github(path, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await readJson(response, "GitHub API");
  if (!response.ok) {
    const error = new Error(data?.message || `GitHub request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function githubGraphql(query, variables) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const data = await readJson(response, "GitHub GraphQL");
  if (!response.ok || data?.errors?.length) throw new Error(data?.errors?.[0]?.message || `GitHub GraphQL failed (${response.status}).`);
  return data.data;
}

async function authenticate(req) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return { error: [401, "Admin session required."] };

  const userResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
  });
  const user = await readJson(userResponse, "Supabase Auth");
  if (!userResponse.ok || !user?.id) return { error: [401, "Admin session expired."] };

  const adminResponse = await supabaseFetch(`/rest/v1/admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=user_id&limit=1`, token);
  const admins = await readJson(adminResponse, "Supabase admin lookup");
  if (!adminResponse.ok || !Array.isArray(admins) || !admins.length) return { error: [403, "PlayNice admin access required."] };
  return { token, user };
}


const root = "/repos/" + OWNER + "/" + REPO;
const draftPath = "/rest/v1/seasonal_cta_drafts?draft_key=eq." + KEY;
const fail = (message, status = 409) => { const e = new Error(message); e.status = status; throw e; };
const stamp = () => new Date().toISOString();
const reset = { review_status:"draft", approved_payload:null, reviewed_at:null, reviewed_by:null, baseline_snapshot:null, prepared_at:null, prepared_by:null, apply_branch:null, apply_pr_number:null, apply_created_at:null, apply_created_by:null, preview_verified_at:null, preview_verified_by:null, verified_head_sha:null, merged_at:null, merged_by:null, merged_commit_sha:null };
function canonical(value) { const result = auditSeasonalCampaigns(value); if (result.errors.length) fail(result.errors.join(" "),400); return result.payload; }
const same = (a,b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
async function db(path, token, options = {}) {
  const response = await supabaseFetch(path,token,options);
  const result = await readJson(response,"Seasonal CTA database");
  if (!response.ok) fail(result?.message || "Seasonal CTA database error.",response.status);
  return result;
}
async function load(token) { return (await db(draftPath+"&select=*",token))?.[0] || null; }
function changedIds(before,after) {
  const previous=new Map(canonical(before).campaigns.map(c=>[c.id,JSON.stringify(c)]));
  return canonical(after).campaigns.filter(c=>previous.get(c.id)!==JSON.stringify(c)).map(c=>c.id);
}
async function readWorkflowRow(row) {
  if(!row?.merged_at || row.baseline_snapshot?.finalized_at || Array.isArray(row.baseline_snapshot?.campaign_ids) || !row.apply_pr_number) return row;
  // Recover the campaign association for merges performed before this feature existed.
  try {
    const pr=await github(root+"/pulls/"+row.apply_pr_number);
    if(!pr.merged || pr.merge_commit_sha!==row.merged_commit_sha || pr.head?.ref!==row.apply_branch || pr.base?.ref!=="main") return row;
    const commit=await github(root+"/commits/"+row.merged_commit_sha);
    const parent=commit.parents?.[0]?.sha;
    if(!parent) return row;
    const before=await source(parent);
    if(before.sha!==row.baseline_snapshot?.source_sha) return row;
    const after=await source(row.merged_commit_sha);
    if(!same(after.live,row.payload)) return row;
    return {...row,baseline_snapshot:{...row.baseline_snapshot,campaign_ids:changedIds(before.live,after.live)}};
  } catch { return row; }
}
async function patch(token,row,fields) {
  const result = await db(draftPath+"&updated_at=eq."+encodeURIComponent(row.updated_at),token,{method:"PATCH",body:JSON.stringify({...fields,updated_at:stamp()})});
  if (!result?.length) fail("Draft changed in another session. Reload.");
  return result[0];
}
async function source(ref="main") {
  const file = await github(root+"/contents/"+CONFIG_PATH+"?ref="+encodeURIComponent(ref));
  return { sha:file.sha, live:parseSeasonalCampaigns(Buffer.from(file.content,"base64").toString("utf8")) };
}
function approved(row) {
  if (row?.review_status !== "approved" || !row.approved_payload || !same(row.payload,row.approved_payload)) fail("Approval does not match draft.");
  return canonical(row.approved_payload);
}
async function checkedPr(row) {
  const desired = approved(row);
  if (!row.apply_pr_number || !row.apply_branch || !row.apply_branch.startsWith("cc-seasonal-cta-")) fail("No seasonal CTA PR.");
  const pr = await github(root+"/pulls/"+row.apply_pr_number);
  if (pr.state !== "open" || pr.head?.ref !== row.apply_branch || pr.head?.repo?.full_name !== OWNER+"/"+REPO || pr.base?.ref !== "main") fail("PR identity changed.");
  const files = await github(root+"/pulls/"+row.apply_pr_number+"/files?per_page=100");
  if (files.length !== 1 || files[0].filename !== CONFIG_PATH) fail("PR must change only seasonal config.");
  if (!same((await source(pr.head.sha)).live,desired)) fail("PR config differs from approval.");
  return pr;
}
async function readyPreview(pr) {
  const statuses = await github(root+"/commits/"+pr.head.sha+"/status");
  if (!statuses.statuses?.some(s => s.context==="Vercel – playnice-site" && s.state==="success")) fail("Shop Preview is not ready.");
  const deployments = await github(root+"/deployments?sha="+encodeURIComponent(pr.head.sha)+"&per_page=100");
  for (const d of deployments) {
    const states = await github(root+"/deployments/"+d.id+"/statuses?per_page=20");
    const s = states[0];
    if (s?.state==="success" && s.environment_url) {
      let u; try { u=new URL(s.environment_url); } catch { continue; }
      if (u.protocol==="https:" && u.hostname.startsWith("playnice-site-") && u.hostname.endsWith(".vercel.app")) return u.href;
    }
  }
  fail("Shop Preview URL unavailable.");
}
export default async function handler(req,res) {
  if(req.method!=="POST") return json(res,405,{error:"Method not allowed."});
  if(!SUPABASE_URL || !SUPABASE_KEY || !GITHUB_TOKEN) return json(res,500,{error:"Seasonal CTA environment incomplete."});
  try {
    const auth=await authenticate(req);
    if(auth.error) return json(res,auth.error[0],{error:auth.error[1]});
    const {token,user}=auth, action=req.body?.action;
    const row=await load(token);
    if(action==="read") {
      try { return json(res,200,{live:(await source()).live,row:await readWorkflowRow(row),apply_available:process.env.VERCEL_ENV!=="preview"}); }
      catch(e) {
        if(e.status!==404 || process.env.VERCEL_ENV!=="preview") throw e;
        const previewSha=process.env.VERCEL_GIT_COMMIT_SHA;
        if(!/^[a-f0-9]{40}$/i.test(previewSha || "")) fail("Preview commit SHA unavailable.");
        return json(res,200,{live:(await source(previewSha)).live,row,apply_available:false});
      }
    }
    if(process.env.VERCEL_ENV==="preview") fail("Preview is read-only. Save and publish from production Control Center.");
    const locked=Boolean(row?.apply_pr_number && !row.merged_at);
    if(action==="finalize") {
      if(!row?.merged_at || !row.apply_pr_number || !row.apply_branch?.startsWith("cc-seasonal-cta-")) fail("No merged seasonal CTA PR to finalize.");
      if(row.baseline_snapshot?.finalized_at) return json(res,200,{ok:true});
      const pr=await github(root+"/pulls/"+row.apply_pr_number);
      if(!pr.merged || pr.base?.ref!=="main" || pr.head?.ref!==row.apply_branch || pr.merge_commit_sha!==row.merged_commit_sha) fail("Merged PR identity could not be verified.");
      try {
        await github(root+"/git/ref/heads/"+encodeURIComponent(row.apply_branch));
        fail("Delete the merged branch in GitHub before finalizing.");
      } catch(e) { if(e.status!==404) throw e; }
      await patch(token,row,{baseline_snapshot:{...row.baseline_snapshot,finalized_at:stamp(),finalized_by:user.id}});
      return json(res,200,{ok:true});
    }
    if(action==="save") {
      if(row?.merged_at && row.apply_pr_number && !row.baseline_snapshot?.finalized_at) fail("Finalize the previous merged PR first.");
      if(locked) fail("Existing PR must be resolved first.");
      if((req.body.revision || null)!==(row?.updated_at || null)) fail("Draft changed. Reload.");
      const payload=canonical(req.body.payload);
      const fields={...reset,payload,created_by:user.id};
      if(row) await patch(token,row,fields);
      else await db("/rest/v1/seasonal_cta_drafts",token,{method:"POST",body:JSON.stringify({...fields,draft_key:KEY})});
      return json(res,200,{ok:true});
    }
    if(!row || row.merged_at) fail("No pending draft.");
    if(["ready","approve","back","discard","prepare","create"].includes(action) && locked) fail("Existing PR must be resolved first.");
    if(action==="discard") {
      const result=await db(draftPath+"&updated_at=eq."+encodeURIComponent(row.updated_at),token,{method:"DELETE"});
      if(!result?.length) fail("Draft changed. Reload.");
    } else if(action==="ready") {
      if(row.review_status!=="draft") fail("Expected draft."); canonical(row.payload); await patch(token,row,{review_status:"ready"});
    } else if(action==="approve") {
      if(row.review_status!=="ready") fail("Expected ready."); await patch(token,row,{review_status:"approved",approved_payload:canonical(row.payload),reviewed_at:stamp(),reviewed_by:user.id});
    } else if(action==="back") {
      await patch(token,row,reset);
    } else if(action==="prepare") {
      const desired=approved(row);
      let main;
      try { main=await source(); } catch(e) { if(e.status===404) fail("Seasonal CTA configuration must be installed on main before Controlled Apply."); throw e; }
      if(same(main.live,desired)) fail("No runtime change.");
      await patch(token,row,{baseline_snapshot:{source_sha:main.sha,campaign_ids:changedIds(main.live,desired)},prepared_at:stamp(),prepared_by:user.id});
    } else if(action==="create") {
      const desired=approved(row);
      if(!row.prepared_at || !row.baseline_snapshot?.source_sha) fail("Prepare first.");
      const ref=await github(root+"/git/ref/heads/main"), base=ref.object.sha, main=await source(base);
      if(main.sha!==row.baseline_snapshot.source_sha) fail("Main config changed. Prepare again.");
      if(same(main.live,desired)) fail("No runtime change.");
      const branch="cc-seasonal-cta-"+randomUUID();
      await github(root+"/git/refs",{method:"POST",body:JSON.stringify({ref:"refs/heads/"+branch,sha:base})});
      let pr;
      try {
        await github(root+"/contents/"+CONFIG_PATH,{method:"PUT",body:JSON.stringify({message:"Control Center seasonal CTA: "+"campaign collection",content:Buffer.from(renderSeasonalCampaigns(desired)).toString("base64"),sha:main.sha,branch})});
        pr=await github(root+"/pulls",{method:"POST",body:JSON.stringify({title:"Control Center seasonal CTA: "+"campaign collection",head:branch,base:"main",draft:true,body:"Controlled Apply. Changes only generated seasonal CTA config. Explicit Preview verification required."})});
        await patch(token,row,{apply_branch:branch,apply_pr_number:pr.number,apply_created_at:stamp(),apply_created_by:user.id});
      } catch(e) {
        if(pr) await github(root+"/pulls/"+pr.number,{method:"PATCH",body:JSON.stringify({state:"closed"})}).catch(()=>{});
        await github(root+"/git/refs/heads/"+branch,{method:"DELETE"}).catch(()=>{});
        throw e;
      }
    } else if(action==="preview" || action==="verify" || action==="merge") {
      const pr=await checkedPr(row);
      const preview_url=await readyPreview(pr);
      if(action==="preview") return json(res,200,{preview_url});
      if(action==="verify") await patch(token,row,{preview_verified_at:stamp(),preview_verified_by:user.id,verified_head_sha:pr.head.sha});
      if(action==="merge") {
        if(!row.preview_verified_at || row.verified_head_sha!==pr.head.sha) fail("Verify the current PR head first.");
        if((await source()).sha!==row.baseline_snapshot?.source_sha) fail("Main config changed. Do not merge.");
        if(pr.draft) await githubGraphql("mutation($id: ID!) { markPullRequestReadyForReview(input: { pullRequestId: $id }) { pullRequest { id isDraft } } }",{id:pr.node_id});
        const merge=await github(root+"/pulls/"+pr.number+"/merge",{method:"PUT",body:JSON.stringify({sha:pr.head.sha,merge_method:"merge"})});
        if(!merge.merged || !merge.sha) fail("GitHub did not merge PR.");
        await patch(token,row,{merged_at:stamp(),merged_by:user.id,merged_commit_sha:merge.sha});
      }
    } else fail("Unknown action.",400);
    return json(res,200,{ok:true});
  } catch(e) { console.error("Seasonal CTA workflow",e); return json(res,e.status>=400 && e.status<600 ? e.status : 500,{error:e.message || "Seasonal CTA workflow failed."}); }
}
