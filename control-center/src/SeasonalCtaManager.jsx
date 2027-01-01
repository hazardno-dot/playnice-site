import React, { useEffect, useMemo, useState } from "react";
import { SEASONAL_GREETING } from "@shop/features/seasonal-greeting/seasonalGreeting.generated.js";
import { auditSeasonalGreeting, SEASONAL_CTA_ACTIONS } from "@shop/features/seasonal-greeting/seasonalGreetingContract.mjs";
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

export default function SeasonalCtaManager() {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => structuredClone(SEASONAL_GREETING));
  const audit = useMemo(() => auditSeasonalGreeting(draft), [draft]);
  const [live, setLive] = useState(SEASONAL_GREETING);
  const [row, setRow] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [applyAvailable, setApplyAvailable] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const refresh = async () => {
    const result = await api("read");
    setLive(result.live); setRow(result.row || null); setLoaded(true); setApplyAvailable(result.apply_available === true);
  };
  useEffect(() => {
    let cancelled = false;
    api("read").then(result => {
      if (!cancelled) { setLive(result.live); setRow(result.row || null); setLoaded(true); setApplyAvailable(result.apply_available === true); }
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
  const working = row && !row.merged_at ? row.payload : live;
  const locked = Boolean(row?.apply_pr_number && !row?.merged_at);
  const status = campaignStatus(live);
  const setField = (key, value) => setDraft(current => ({ ...current, [key]: value }));
  const setCopy = (lang, key, value) => setDraft(current => ({ ...current, copy: { ...current.copy, [lang]: { ...current.copy[lang], [key]: value } } }));
  const startEdit = () => { setDraft(structuredClone(working)); setEditing(true); };
  return <section className="seasonal-cc-panel">
    <div className="announcement-section-head"><div><span>SEASONAL COMMUNICATION</span><h2>Sticky CTA</h2></div><div className="announcement-head-actions"><span className={"announcement-status " + (status === "ACTIVE" ? "enabled" : "disabled")}>{status}</span>{!editing && <button disabled={!loaded || Boolean(busy) || locked} onClick={startEdit}>Edit settings</button>}</div></div>
    <div className="seasonal-cc-body">
      <div className="seasonal-cc-summary">
        <div><span>CAMPAIGN · {applyAvailable ? "MAIN CONFIG" : "PREVIEW CONFIG"}</span><strong>{live.id}</strong></div>
        <div><span>START · MONTENEGRO</span><strong>{formatDate(live.startsAt)}</strong></div>
        <div><span>EXPIRY · MONTENEGRO</span><strong>{formatDate(live.endsAt)}</strong></div>
        <div><span>STANDARD / SEASONAL</span><strong>{live.standardMs / 1000}s / {live.greetingMs / 1000}s</strong></div>
      </div>
      {row && !row.merged_at && <div className="seasonal-cc-draft-summary">
        <div className="seasonal-cc-draft-heading"><strong>SAVED DRAFT · {row.review_status.toUpperCase()}</strong><span>Not published</span></div>
        <div className="seasonal-cc-summary">
          <div><span>CAMPAIGN / STATUS</span><strong>{row.payload.id} · {row.payload.enabled ? "Enabled" : "Disabled"}</strong></div>
          <div><span>START · MONTENEGRO</span><strong>{formatDate(row.payload.startsAt)}</strong></div>
          <div><span>EXPIRY · MONTENEGRO</span><strong>{formatDate(row.payload.endsAt)}</strong></div>
          <div><span>STANDARD / SEASONAL</span><strong>{row.payload.standardMs / 1000}s / {row.payload.greetingMs / 1000}s</strong></div>
        </div>
      </div>}
      {editing && <div className="seasonal-cc-editor">
        <div className={"announcement-editor-validation " + (audit.errors.length ? "blocked" : "ok")} aria-live="polite"><strong>{audit.errors.length ? "VALIDATION BLOCKED" : "VALIDATION PASSED"}</strong><span>{audit.errors.length ? audit.errors.join(" · ") : "Bilingual copy, dates and rotation are valid."}</span></div>
        <div className="announcement-editor-grid">
          <label><span>Promotional action</span><select value={draft.action || "none"} onChange={e => setField("action", e.target.value)}>{SEASONAL_CTA_ACTIONS.map(action => <option key={action} value={action}>{action}</option>)}</select></label>
          <label><span>Campaign ID</span><input value={draft.id} onChange={e => setField("id", e.target.value)} /></label>
          <label className="announcement-enabled-field"><input type="checkbox" checked={draft.enabled} onChange={e => setField("enabled", e.target.checked)} /><span>Enabled</span></label>
          <label><span>Start · ISO with timezone</span><input value={draft.startsAt} onChange={e => setField("startsAt", e.target.value)} placeholder="2027-01-01T00:00:00+01:00" /></label>
          <label><span>Expiry · ISO with timezone</span><input value={draft.endsAt} onChange={e => setField("endsAt", e.target.value)} placeholder="2027-01-04T00:00:00+01:00" /></label>
          <label><span>Standard CTA · seconds</span><input type="number" min="5" max="60" step="1" value={draft.standardMs / 1000} onChange={e => setField("standardMs", Number(e.target.value) * 1000)} /></label>
          <label><span>Seasonal message · seconds</span><input type="number" min="3" max="15" step="1" value={draft.greetingMs / 1000} onChange={e => setField("greetingMs", Number(e.target.value) * 1000)} /></label>
          {["sr","en"].flatMap(lang => ["title","subtitle"].map(key => <label key={lang + key}><span>{lang.toUpperCase()} {key} · {[...draft.copy[lang][key]].length}/25</span><input value={draft.copy[lang][key]} onChange={e => setCopy(lang,key,e.target.value)} /></label>))}
        </div>
        <div className="announcement-editor-actions"><button disabled={Boolean(busy)} onClick={() => setEditing(false)}>Cancel</button><button className="primary" disabled={Boolean(busy) || audit.errors.length > 0 || !loaded} onClick={() => run("save", { payload: audit.payload, revision: row?.updated_at || null })}>{busy === "save" ? "Saving…" : "Save draft"}</button></div>
        <p className="seasonal-cc-note">Draft only. Storefront changes require approval, Preview verification and explicit merge.</p>
      </div>}
      {loaded && !applyAvailable && <p className="seasonal-cc-note" role="status">Preview setup: draft and approval testing available. Prepare and Apply unlock after the configuration is installed on main.</p>}
      {error && <div className="announcement-error" role="alert">{error} <button disabled={Boolean(busy)} onClick={() => run("read")}>Reload</button></div>}
      {!editing && row && <div className="seasonal-cc-workflow">
        <div className="announcement-row-top"><div><span className="announcement-draft-badge">{row.merged_at ? "MERGED" : row.preview_verified_at ? "VERIFIED" : row.apply_pr_number ? "PR CREATED" : row.prepared_at ? "PREPARED" : row.review_status.toUpperCase()}</span><code>{row.payload.id}</code></div></div>
        <div className="announcement-row-actions">
          {!row.merged_at && !locked && row.review_status === "draft" && <button className="workflow" disabled={Boolean(busy)} onClick={() => run("ready")}>Mark ready</button>}
          {!row.merged_at && !locked && row.review_status === "ready" && <button className="workflow primary" disabled={Boolean(busy)} onClick={() => run("approve")}>Approve</button>}
          {!row.merged_at && !locked && row.review_status !== "draft" && <button disabled={Boolean(busy)} onClick={() => run("back")}>Back to draft</button>}
          {!row.merged_at && !locked && row.review_status === "approved" && !row.prepared_at && <button className="workflow primary" disabled={Boolean(busy) || !applyAvailable} onClick={() => run("prepare")}>Prepare change</button>}
          {!row.merged_at && !locked && row.prepared_at && <button className="workflow primary" disabled={Boolean(busy) || !applyAvailable} onClick={() => run("create")}>Create draft PR</button>}
          {row.apply_pr_number && <a href={"https://github.com/hazardno-dot/playnice-site/pull/" + row.apply_pr_number} target="_blank" rel="noreferrer">Open PR #{row.apply_pr_number}</a>}
          {locked && <button disabled={Boolean(busy)} onClick={openPreview}>Open Preview</button>}
          {locked && !row.preview_verified_at && <button className="workflow primary" disabled={Boolean(busy)} onClick={() => run("verify")}>Mark preview verified</button>}
          {locked && row.preview_verified_at && <button className="workflow primary" disabled={Boolean(busy)} onClick={() => { if (window.confirm("Merge verified seasonal CTA PR?")) run("merge"); }}>Merge verified PR #{row.apply_pr_number}</button>}
          {!locked && !row.merged_at && <button className="danger" disabled={Boolean(busy)} onClick={() => { if (window.confirm("Discard seasonal CTA draft?")) run("discard"); }}>Discard draft</button>}
        </div>
        {busy && <p className="seasonal-cc-note" role="status">Working: {busy}…</p>}
      </div>}
      <div className="seasonal-cc-previews">{["sr","en"].map(lang => <Preview key={lang} lang={lang} config={editing ? audit.payload : working} label={editing ? "UNSAVED COPY PREVIEW" : row && !row.merged_at ? "DRAFT COPY PREVIEW" : "STOREFRONT COPY"} />)}</div>
      <p className="seasonal-cc-note">One seasonal campaign at a time. The promotional destination applies only while promotional copy is visible. Checkout and saved selection take priority. The separate Le Journal link stays unchanged. Expiry restores standard CTA.</p>
    </div>
  </section>;
}
