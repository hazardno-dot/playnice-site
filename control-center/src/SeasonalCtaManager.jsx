import React, { useEffect, useMemo, useState } from "react";
import { SEASONAL_GREETING } from "@shop/features/seasonal-greeting/seasonalGreeting.generated.js";
import { auditSeasonalGreeting, auditSeasonalCampaigns, SEASONAL_CTA_ACTIONS } from "@shop/features/seasonal-greeting/seasonalGreetingContract.mjs";
import "./seasonal-cta-manager.css";
import { supabase } from "./supabase";

function campaignStatus(config, now = Date.now()) {
  if (!config.enabled) return "DISABLED";
  if (now < Date.parse(config.startsAt)) return "SCHEDULED";
  if (now >= Date.parse(config.endsAt)) return "EXPIRED";
  return "ACTIVE";
}
function formatDate(value) {
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return "—";
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Podgorica", dateStyle: "medium", timeStyle: "short" }).format(time);
}
function Preview({ config, lang, label }) {
  const copy = config.copy[lang];
  return <div className="seasonal-cc-preview-group">
    <span>{lang.toUpperCase()} · {label}</span>
    <div className="seasonal-cc-preview">
      <div><strong>✧ {copy.title || "—"}</strong><small>{copy.subtitle || "—"}</small></div>
      <span>{lang === "sr" ? "Pročitaj" : "Read"} · Le Journal →</span>
    </div>
  </div>;
}

async function api(action, extra = {}) {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data?.session?.access_token) throw new Error("Admin session required.");
  const response = await fetch("/api/seasonal-cta", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + data.session.access_token },
    body: JSON.stringify({ action, ...extra }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Seasonal CTA workflow failed (" + response.status + ").");
  return result;
}

function CampaignCard({campaign:c,live,canEdit,onEdit,workflow}) {
  const status=campaignStatus(c);
  const changed=JSON.stringify(live)!==JSON.stringify(c);
  return <article className={"announcement-row seasonal-campaign-card"+(changed?" seasonal-campaign-pending":"")}><div className="announcement-row-top"><div><span className={"announcement-status "+(!live?"disabled":status==="ACTIVE"?"enabled":"disabled")}>{!live?"DRAFT":status}</span>{changed&&<span className="announcement-draft-badge">UNPUBLISHED</span>}<code>{c.id}</code></div><strong>Priority {c.priority}</strong></div>
    <div className="seasonal-cc-summary"><div><span>START · MONTENEGRO</span><strong>{formatDate(c.startsAt)}</strong></div><div><span>EXPIRY · MONTENEGRO</span><strong>{formatDate(c.endsAt)}</strong></div><div><span>STANDARD / PROMO</span><strong>{c.standardMs/1000}s / {c.greetingMs/1000}s</strong></div><div><span>ACTION</span><strong>{c.action||"none"}</strong></div></div>
    <div className="seasonal-cc-previews">{["sr","en"].map(lang=><Preview key={lang} lang={lang} config={c} label={changed?"DRAFT COPY":"STOREFRONT COPY"}/>)}</div>
    <div className="announcement-row-actions"><button disabled={!canEdit} onClick={onEdit}>Edit campaign</button></div>
    {workflow}
  </article>;
}

export default function SeasonalCtaManager() {
  const [editing, setEditing] = useState(false);
  const [originalId,setOriginalId]=useState(null);
  const [draft, setDraft] = useState(null);
  const audit = useMemo(() => auditSeasonalGreeting(draft || {}), [draft]);
  const [live, setLive] = useState(()=>auditSeasonalCampaigns(SEASONAL_GREETING).payload);
  const [row, setRow] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [applyAvailable, setApplyAvailable] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const refresh = async () => {
    const result = await api("read");
    setLive(auditSeasonalCampaigns(result.live).payload); setRow(result.row || null); setLoaded(true); setApplyAvailable(result.apply_available === true);
  };
  useEffect(() => {
    let cancelled = false;
    api("read").then(result => {
      if (!cancelled) { setLive(auditSeasonalCampaigns(result.live).payload); setRow(result.row || null); setLoaded(true); setApplyAvailable(result.apply_available === true); }
    }).catch(e => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, []);
  const run = async (action, extra = {}) => {
    setBusy(action); setError("");
    try {
      const result = await api(action, extra);
      if (action !== "preview") await refresh();
      if (action === "save") setEditing(false);
      return result;
    } catch (e) { setError(e.message); return null; }
    finally { setBusy(""); }
  };
  const openPreview = async () => {
    const popup = window.open("", "_blank");
    const result = await run("preview");
    if (!result?.preview_url) { popup?.close(); return; }
    if (popup) { popup.opener = null; popup.location.href = result.preview_url; }
    else window.open(result.preview_url, "_blank", "noopener,noreferrer");
  };
  const working = row && !row.merged_at ? auditSeasonalCampaigns(row.payload).payload : live;
  const collection = working.campaigns;
  const liveIds = new Map(live.campaigns.map(c=>[c.id,c]));
  const locked = Boolean(row?.apply_pr_number && !row?.merged_at);
  const activeCount=live.campaigns.filter(c=>campaignStatus(c)==="ACTIVE").length;
  const duplicate=editing&&collection.some(c=>c.id===audit.payload.id&&c.id!==originalId);
  const priorityValid=Number.isInteger(draft?.priority)&&draft.priority>=0&&draft.priority<=999;
  const needsFinalize=Boolean(row?.merged_at && row.apply_pr_number && !row.baseline_snapshot?.finalized_at);
  const canEdit=loaded&&!busy&&!locked&&!needsFinalize;
  const saveCampaign=()=>{
    const next={...audit.payload,priority:draft.priority};
    const campaigns=originalId?collection.map(c=>c.id===originalId?next:c):[...collection,next];
    return run("save",{payload:{version:2,campaigns},revision:row?.updated_at||null});
  };
  const setField = (key, value) => setDraft(current => ({ ...current, [key]: value }));
  const setCopy = (lang, key, value) => setDraft(current => ({ ...current, copy: { ...current.copy, [lang]: { ...current.copy[lang], [key]: value } } }));
  const startEdit = campaign => { setOriginalId(campaign.id);setDraft(structuredClone(campaign));setEditing(true); };
  const startNew=()=>{setOriginalId(null);setDraft({id:"",enabled:true,priority:10,startsAt:new Date().toISOString(),endsAt:new Date(Date.now()+7*86400000).toISOString(),standardMs:10000,greetingMs:6000,action:"none",copy:{sr:{title:"",subtitle:""},en:{title:"",subtitle:""}}});setEditing(true);};
  const changedCampaigns=collection.filter(c=>JSON.stringify(liveIds.get(c.id))!==JSON.stringify(c));
  const singleChangedId=changedCampaigns.length===1?changedCampaigns[0].id:null;
  const sharedWorkflow=(!editing && row && !row.merged_at && applyAvailable && <div className="seasonal-cc-workflow">
        <div className="announcement-row-top"><div><span className="announcement-draft-badge">{row.merged_at ? "MERGED" : row.preview_verified_at ? "VERIFIED" : row.apply_pr_number ? "PR CREATED" : row.prepared_at ? "PREPARED" : row.review_status.toUpperCase()}</span><code>{changedCampaigns.length === 1 ? "Campaign changeset" : "Shared campaign changeset"}</code></div></div>
        <div className="announcement-row-actions">
          {!row.merged_at && !locked && row.review_status === "draft" && <button className="workflow" disabled={Boolean(busy)} onClick={() => run("ready")}>Mark ready</button>}
          {!row.merged_at && !locked && row.review_status === "ready" && <button className="workflow primary" disabled={Boolean(busy)} onClick={() => run("approve")}>Approve</button>}
          {!row.merged_at && !locked && row.review_status !== "draft" && <button disabled={Boolean(busy)} onClick={() => run("back")}>Back to draft</button>}
          {!row.merged_at && !locked && row.review_status === "approved" && !row.prepared_at && <button className="workflow primary" disabled={Boolean(busy) || !applyAvailable} onClick={() => run("prepare")}>Prepare change</button>}
          {!row.merged_at && !locked && row.prepared_at && <button className="workflow primary" disabled={Boolean(busy) || !applyAvailable} onClick={() => run("create")}>Create draft PR</button>}
          {row.apply_pr_number && <a href={"https://github.com/hazardno-dot/playnice-site/pull/" + row.apply_pr_number} target="_blank" rel="noreferrer">Open PR #{row.apply_pr_number}</a>}
          {locked && <button disabled={Boolean(busy)} onClick={openPreview}>Open Preview</button>}
          {locked && !row.preview_verified_at && <button className="workflow primary" disabled={Boolean(busy)} onClick={() => run("verify")}>Mark preview verified</button>}
          {locked && row.preview_verified_at && <button className="workflow primary" disabled={Boolean(busy)} onClick={() => { if (window.confirm("Merge verified PR for the entire pending campaign collection?")) run("merge"); }}>Merge verified PR #{row.apply_pr_number}</button>}
          {!locked && !row.merged_at && <button className="danger" disabled={Boolean(busy)} onClick={() => { if (window.confirm("Discard the pending changes for all campaigns in this collection?")) run("discard"); }}>Discard draft</button>}
        </div>
        {busy && <p className="seasonal-cc-note" role="status">Working: {busy}…</p>}
      </div>);
  const finalIds=needsFinalize&&Array.isArray(row.baseline_snapshot?.campaign_ids)?row.baseline_snapshot.campaign_ids:[];
  const finalId=finalIds.length===1&&collection.some(c=>c.id===finalIds[0])?finalIds[0]:null;
  const finalWorkflow=(!editing&&needsFinalize&&<div className="seasonal-cc-workflow">
    <div className="announcement-row-top"><div><span className="announcement-draft-badge">MERGED · AWAITING FINALIZATION</span><code>{finalId?"Campaign changeset":"Campaign collection"}</code></div></div>
    <p className="seasonal-cc-note">Verify production, open the merged PR and delete its branch. Finalize to close this workflow.</p>
    <div className="announcement-row-actions">
      <a href={"https://github.com/hazardno-dot/playnice-site/pull/"+row.apply_pr_number} target="_blank" rel="noreferrer">Open PR #{row.apply_pr_number}</a>
      <button className="workflow primary" disabled={Boolean(busy)||!applyAvailable} onClick={()=>{if(window.confirm("Have you verified production and deleted the merged branch?"))run("finalize");}}>Finalize after merge</button>
    </div>
  </div>);
  const campaignCard=c=><CampaignCard key={c.id} campaign={c} live={liveIds.get(c.id)} canEdit={canEdit} onEdit={()=>startEdit(c)} workflow={finalId===c.id?finalWorkflow:singleChangedId===c.id?sharedWorkflow:null}/>;
  return <section className="seasonal-cc-panel">
    <div className="announcement-section-head"><div><span>CAMPAIGN MANAGEMENT</span><h2>Sticky CTA campaigns</h2></div><div className="announcement-head-actions">{!editing&&<button disabled={!canEdit} onClick={startNew}>+ New campaign</button>}</div></div>
    <div className="seasonal-cc-body">
      <div className="seasonal-cc-summary seasonal-cc-overview"><div><span>CAMPAIGNS</span><strong>{collection.length}</strong></div><div><span>LIVE ACTIVE</span><strong>{activeCount}</strong></div><div><span>PENDING CHANGESET</span><strong>{row&&!row.merged_at?"1":"0"}</strong></div><div><span>SOURCE</span><strong>{applyAvailable?"MAIN CONFIG":"READ-ONLY PREVIEW"}</strong></div></div>
      {row&&!row.merged_at&&<p className="seasonal-cc-note">Saved collection draft · {row.review_status.toUpperCase()} · not published. All changes publish together.</p>}
      {!editing&&<div className="seasonal-campaign-list">{changedCampaigns.map(campaignCard)}{collection.filter(c=>!changedCampaigns.includes(c)&&(c.id===finalId||(campaignStatus(c)!=="EXPIRED"&&c.enabled))).map(campaignCard)}</div>}
      {!singleChangedId&&sharedWorkflow&&<div className="seasonal-cc-shared-workflow">{sharedWorkflow}</div>}
      {!finalId&&finalWorkflow&&<div className="seasonal-cc-shared-workflow">{finalWorkflow}</div>}
      {!editing&&<details className="seasonal-cc-history"><summary>Campaign history / disabled campaigns</summary>{collection.filter(c=>!changedCampaigns.includes(c)&&c.id!==finalId&&(campaignStatus(c)==="EXPIRED"||!c.enabled)).map(campaignCard)}<p><a href="https://github.com/hazardno-dot/playnice-site/commits/main/playnice-site/src/features/seasonal-greeting/seasonalGreeting.generated.js" target="_blank" rel="noreferrer">Published configuration history</a></p>{row?.merged_at&&row.apply_pr_number&&<p><a href={"https://github.com/hazardno-dot/playnice-site/pull/"+row.apply_pr_number} target="_blank" rel="noreferrer">Last merged PR #{row.apply_pr_number}</a></p>}</details>}
      {editing && <div className="seasonal-cc-editor">
        <div className={"announcement-editor-validation " + (audit.errors.length || duplicate || !priorityValid ? "blocked" : "ok")} aria-live="polite"><strong>{audit.errors.length || duplicate || !priorityValid ? "VALIDATION BLOCKED" : "VALIDATION PASSED"}</strong><span>{[...audit.errors,...(duplicate?["Duplicate campaign ID."]:[]),...(!priorityValid?["Priority must be 0–999."]:[])].join(" · ") || "Bilingual copy, dates and rotation are valid."}</span></div>
        <div className="announcement-editor-grid">
          <label><span>Priority</span><input type="number" min="0" max="999" step="1" value={draft.priority} onChange={e=>setField("priority",Number(e.target.value))}/></label>
          <label><span>Promotional action</span><select value={draft.action || "none"} onChange={e => setField("action", e.target.value)}>{SEASONAL_CTA_ACTIONS.map(action => <option key={action} value={action}>{action}</option>)}</select></label>
          <label><span>Campaign ID</span><input value={draft.id} disabled={originalId!==null} onChange={e => setField("id", e.target.value)} /></label>
          <label className="announcement-enabled-field"><input type="checkbox" checked={draft.enabled} onChange={e => setField("enabled", e.target.checked)} /><span>Enabled</span></label>
          <label><span>Start · ISO with timezone</span><input value={draft.startsAt} onChange={e => setField("startsAt", e.target.value)} placeholder="2027-01-01T00:00:00+01:00" /></label>
          <label><span>Expiry · ISO with timezone</span><input value={draft.endsAt} onChange={e => setField("endsAt", e.target.value)} placeholder="2027-01-04T00:00:00+01:00" /></label>
          <label><span>Standard CTA · seconds</span><input type="number" min="5" max="60" step="1" value={draft.standardMs / 1000} onChange={e => setField("standardMs", Number(e.target.value) * 1000)} /></label>
          <label><span>Seasonal message · seconds</span><input type="number" min="3" max="15" step="1" value={draft.greetingMs / 1000} onChange={e => setField("greetingMs", Number(e.target.value) * 1000)} /></label>
          {["sr","en"].flatMap(lang => ["title","subtitle"].map(key => <label key={lang + key}><span>{lang.toUpperCase()} {key} · {[...draft.copy[lang][key]].length}/25</span><input value={draft.copy[lang][key]} onChange={e => setCopy(lang,key,e.target.value)} /></label>))}
        </div>
        <div className="announcement-editor-actions"><button disabled={Boolean(busy)} onClick={() => setEditing(false)}>Cancel</button><button className="primary" disabled={Boolean(busy) || audit.errors.length > 0 || duplicate || !priorityValid || !applyAvailable || !loaded} onClick={saveCampaign}>{busy === "save" ? "Saving…" : "Save draft"}</button></div>
        <p className="seasonal-cc-note">Draft only. Storefront changes require approval, Preview verification and explicit merge.</p>
      </div>}
      {loaded && !applyAvailable && <p className="seasonal-cc-note" role="status">Preview is read-only. Edit and inspect unsaved copy; saving and publishing are available from production Control Center.</p>}
      {error && <div className="announcement-error" role="alert">{error} <button disabled={Boolean(busy)} onClick={() => run("read")}>Reload</button></div>}
      {editing&&<div className="seasonal-cc-previews">{["sr","en"].map(lang=><Preview key={lang} lang={lang} config={audit.payload} label="UNSAVED COPY PREVIEW"/>)}</div>}
      <p className="seasonal-cc-note">Lower priority numbers rotate first. Standard CTA precedes each promotion. Checkout and saved selection take priority. Expired campaigns remain in history. The separate Le Journal link stays unchanged.</p>
    </div>
  </section>;
}
