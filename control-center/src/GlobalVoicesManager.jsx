import React, { useMemo, useState } from "react";
import { globalVoices } from "@shop/features/global-voices/globalVoices.js";
import "./global-voices-manager.css";

const PERMISSIONS = ["Profile publication", "Photography", "Community voting", "Video content", "Guest article publication", "Article translation"];
const SECTIONS = ["Creators", "Consent & Permissions", "Outreach", "Community Voting", "Creator Suggestions", "Fragrance Connections", "Share Your Art", "Publishing & SEO"];
const links = (items = []) => items.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.label} ↗</a></li>);

export default function GlobalVoicesManager() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(globalVoices[0]?.id);
  const [language, setLanguage] = useState("en");
  const [section, setSection] = useState("Creators");
  const visible = useMemo(() => globalVoices.filter(c => (c.name + " " + c.id).toLowerCase().includes(query.trim().toLowerCase())), [query]);
  const creator = visible.find(c => c.id === selectedId) || visible[0];
  return <section className="cc-gv">
    <div className="cc-gv-kpis">{[["Creators",globalVoices.length],["Verified consents","—"],["Published profiles","—"],["Guest articles","—"]].map(([label,value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
    <div className="cc-gv-notice"><strong>Editorial foundation · Read only</strong><p>Canonical profile content from this branch. Permission records are not connected yet. No publication, contact or voting actions are enabled.</p></div>
    <nav className="cc-gv-tabs" aria-label="Global Voices sections">{SECTIONS.map(item => <button key={item} type="button" aria-pressed={section===item} onClick={() => setSection(item)}>{item}</button>)}</nav>
    <div className="cc-gv-layout">
      <aside className="cc-gv-list"><label>Find a creator<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search creators…" /></label>
        {visible.map(c => <button type="button" key={c.id} aria-pressed={creator?.id===c.id} onClick={() => setSelectedId(c.id)}><span className="cc-gv-monogram">{c.initials}</span><span><strong>{c.name}</strong><small>Editorial draft</small></span></button>)}
        {!visible.length && <p>No matching creators.</p>}
      </aside>
      <article className="cc-gv-detail">{creator ? <>
        <div className="cc-gv-heading"><span className="cc-gv-monogram">{creator.initials}</span><div><small>GLOBAL VOICES · INDEPENDENT</small><h2>{creator.name}</h2><code>/global-voices/{creator.id}</code></div></div>
        {section==="Creators" ? <>
          <div className="cc-gv-tabs" aria-label="Biography language">{["en","sr"].map(lang => <button key={lang} type="button" aria-pressed={language===lang} onClick={() => setLanguage(lang)}>{lang.toUpperCase()}</button>)}</div>
          <h3>Fragrance focus</h3><p>{creator.focus[language]}</p><h3>Professional journey</h3>
          {(creator.bio?.[language] || "").split(/\n\s*\n/).filter(Boolean).map((paragraph,i) => <p key={i}>{paragraph}</p>)}
          <h3>Official channels</h3><ul>{links(creator.channels || [{label:"Channel",url:creator.url}])}</ul>
          <h3>Editorial sources</h3><ul>{links(creator.sources)}</ul>
        </> : section==="Consent & Permissions" ? <>
          <h3>Permission register</h3><p>Backend not connected. No consent is inferred or recorded by this preview.</p>
          <div className="cc-gv-permissions">{PERMISSIONS.map(permission => <div key={permission}><strong>{permission}</strong><span>Not verified</span></div>)}</div>
        </> : <><h3>{section}</h3><p>This workflow is not connected yet. No records or actions are available.</p></>}
      </> : <p>Select a creator.</p>}</article>
    </div>
  </section>;
}
