import React, { useMemo, useState } from "react";
import { SEASONAL_GREETING } from "@shop/features/seasonal-greeting/seasonalGreeting.generated.js";
import { auditSeasonalGreeting } from "@shop/features/seasonal-greeting/seasonalGreetingContract.mjs";
import "./seasonal-cta-manager.css";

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
function Preview({ config, lang }) {
  const copy = config.copy[lang];
  return <div className="seasonal-cc-preview-group">
    <span>{lang.toUpperCase()} · STOREFRONT COPY</span>
    <div className="seasonal-cc-preview">
      <div><strong>✧ {copy.title || "—"}</strong><small>{copy.subtitle || "—"}</small></div>
      <span>{lang === "sr" ? "Pročitaj" : "Read"} · Le Journal →</span>
    </div>
  </div>;
}

export default function SeasonalCtaManager() {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => structuredClone(SEASONAL_GREETING));
  const audit = useMemo(() => auditSeasonalGreeting(draft), [draft]);
  const status = campaignStatus(SEASONAL_GREETING);
  const setField = (key, value) => setDraft(current => ({ ...current, [key]: value }));
  const setCopy = (lang, key, value) => setDraft(current => ({ ...current, copy: { ...current.copy, [lang]: { ...current.copy[lang], [key]: value } } }));
  const startEdit = () => { setDraft(structuredClone(SEASONAL_GREETING)); setEditing(true); };
  return <section className="seasonal-cc-panel">
    <div className="announcement-section-head"><div><span>SEASONAL COMMUNICATION</span><h2>Sticky CTA</h2></div><div className="announcement-head-actions"><span className={"announcement-status " + (status === "ACTIVE" ? "enabled" : "disabled")}>{status}</span>{!editing && <button onClick={startEdit}>Edit settings</button>}</div></div>
    <div className="seasonal-cc-body">
      <div className="seasonal-cc-summary">
        <div><span>CAMPAIGN · BUILT CONFIG</span><strong>{SEASONAL_GREETING.id}</strong></div>
        <div><span>START · MONTENEGRO</span><strong>{formatDate(SEASONAL_GREETING.startsAt)}</strong></div>
        <div><span>EXPIRY · MONTENEGRO</span><strong>{formatDate(SEASONAL_GREETING.endsAt)}</strong></div>
        <div><span>STANDARD / SEASONAL</span><strong>{SEASONAL_GREETING.standardMs / 1000}s / {SEASONAL_GREETING.greetingMs / 1000}s</strong></div>
      </div>
      {editing && <div className="seasonal-cc-editor">
        <div className={"announcement-editor-validation " + (audit.errors.length ? "blocked" : "ok")} aria-live="polite"><strong>{audit.errors.length ? "VALIDATION BLOCKED" : "VALIDATION PASSED"}</strong><span>{audit.errors.length ? audit.errors.join(" · ") : "Bilingual copy, dates and rotation are valid."}</span></div>
        <div className="announcement-editor-grid">
          <label><span>Campaign ID</span><input value={draft.id} onChange={e => setField("id", e.target.value)} /></label>
          <label className="announcement-enabled-field"><input type="checkbox" checked={draft.enabled} onChange={e => setField("enabled", e.target.checked)} /><span>Enabled</span></label>
          <label><span>Start · ISO with timezone</span><input value={draft.startsAt} onChange={e => setField("startsAt", e.target.value)} placeholder="2027-01-01T00:00:00+01:00" /></label>
          <label><span>Expiry · ISO with timezone</span><input value={draft.endsAt} onChange={e => setField("endsAt", e.target.value)} placeholder="2027-01-04T00:00:00+01:00" /></label>
          <label><span>Standard CTA · seconds</span><input type="number" min="5" max="60" step="1" value={draft.standardMs / 1000} onChange={e => setField("standardMs", Number(e.target.value) * 1000)} /></label>
          <label><span>Seasonal message · seconds</span><input type="number" min="3" max="15" step="1" value={draft.greetingMs / 1000} onChange={e => setField("greetingMs", Number(e.target.value) * 1000)} /></label>
          {["sr","en"].flatMap(lang => ["title","subtitle"].map(key => <label key={lang + key}><span>{lang.toUpperCase()} {key} · {[...draft.copy[lang][key]].length}/25</span><input value={draft.copy[lang][key]} onChange={e => setCopy(lang,key,e.target.value)} /></label>))}
        </div>
        <div className="announcement-editor-actions"><button onClick={() => setEditing(false)}>Cancel</button><button className="primary" disabled title="Controlled draft storage is not connected yet">Save draft</button></div>
        <p className="seasonal-cc-note">Editor preview only. Draft storage and controlled publishing are not connected yet.</p>
      </div>}
      <div className="seasonal-cc-previews">{["sr","en"].map(lang => <Preview key={lang} lang={lang} config={editing ? audit.payload : SEASONAL_GREETING} />)}</div>
      <p className="seasonal-cc-note">One seasonal campaign at a time. The standard CTA action and Le Journal link remain unchanged. Expiry automatically restores standard copy.</p>
    </div>
  </section>;
}
