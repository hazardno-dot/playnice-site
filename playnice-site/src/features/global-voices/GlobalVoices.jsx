import React, { useEffect, useMemo, useRef, useState } from "react";
import { globalVoices } from "./globalVoices";
import "./GlobalVoices.css";

const copy = {
  en: { eyebrow: "An independent fragrance community", intro: "Different voices. One shared passion.", description: "Discover the people who share our curiosity about fragrance, wherever in the world they call home.", explore: "Explore the voices", search: "Find a creator", visit: "Explore channel", profile: "Creator profile", close: "Close profile", focus: "Fragrance focus", channels: "Official links", empty: "No creators match your search.", together: "Let's grow together.", closing: "Fragrance has no borders. Neither does curiosity.", disclaimer: "PlayNice Global Voices is an independent editorial and community initiative. Inclusion does not imply affiliation, endorsement or partnership unless explicitly stated. Third-party content and trademarks belong to their respective rights holders." },
  sr: { eyebrow: "Nezavisna parfemska zajednica", intro: "Različiti glasovi. Jedna zajednička strast.", description: "Otkrijte ljude koji dele našu radoznalost prema mirisima, gde god da žive.", explore: "Otkrijte kreatore", search: "Pronađite kreatora", visit: "Istraži kanal", profile: "Profil kreatora", close: "Zatvori profil", focus: "Parfemski fokus", channels: "Zvanični linkovi", empty: "Nema kreatora koji odgovaraju pretrazi.", together: "Rastimo zajedno.", closing: "Mirisi ne poznaju granice. Ni radoznalost.", disclaimer: "PlayNice Global Voices je nezavisna urednička inicijativa i inicijativa zajednice. Uvrštavanje kreatora ne podrazumeva povezanost, podršku ili partnerstvo, osim kada je to izričito navedeno. Prava na sadržaj i zaštitne znakove trećih strana pripadaju njihovim nosiocima." }
};

export default function GlobalVoices({ lang = "en" }) {
  const language = lang === "sr" ? "sr" : "en";
  const t = copy[language];
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const selectedCreator = globalVoices.find(c => c.id === selectedId);
  const profileRef = useRef(null);
  const triggerRef = useRef(null);
  useEffect(() => { if (selectedId) profileRef.current?.focus(); }, [selectedId]);
  const closeProfile = () => { setSelectedId(null); triggerRef.current?.focus(); };
  const creators = useMemo(() => globalVoices.filter(c => (c.name + " " + c.focus[language]).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [language, query]);
  return (
    <section className="global-voices" aria-labelledby="global-voices-title">
      <header className="gv-hero">
        <p className="gv-eyebrow">{t.eyebrow}</p>
        <h1 id="global-voices-title">Global Voices.</h1>
        <p className="gv-intro">{t.intro}</p>
        <div className="gv-orbit" aria-hidden="true">
<svg viewBox="0 0 320 116" fill="none"><g stroke="currentColor" strokeWidth=".7"><path d="M8 58H104M216 58H312" opacity=".35"/><circle cx="160" cy="58" r="49"/><ellipse cx="160" cy="58" rx="23" ry="49"/><ellipse cx="160" cy="58" rx="49" ry="20"/><path d="M111 58H209M160 9V107" opacity=".6"/><ellipse cx="160" cy="58" rx="83" ry="25" transform="rotate(-23 160 58)" opacity=".65"/><circle cx="160" cy="58" r="56" strokeDasharray="1 6" opacity=".45"/></g><g fill="currentColor"><circle cx="179" cy="21" r="2.5"/><circle cx="130" cy="73" r="2"/><circle cx="219" cy="30" r="2.5"/><circle cx="101" cy="84" r="2"/></g></svg>
</div><p className="gv-manifesto" lang="en">Born in Montenegro.<br /><span>Built for the world.</span></p>
        <p className="gv-description">{t.description}</p>
      </header>
      <div className="gv-directory">
        <div className="gv-toolbar">
          <h2>{t.explore}</h2>
          <label className="gv-search"><span className="gv-sr-only">{t.search}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg><input type="search" placeholder={t.search} value={query} onChange={e => setQuery(e.target.value)} /></label>
        </div>
        <div className="gv-grid">
          {creators.map(c => <article className="gv-card" key={c.id}>
            <span className="gv-initials" aria-hidden="true">{c.initials}</span>
            <h3><button type="button" className="gv-profile-trigger" aria-expanded={selectedId === c.id} aria-controls={selectedId === c.id ? "gv-creator-profile" : undefined} onClick={event => { triggerRef.current = event.currentTarget; setSelectedId(current => current === c.id ? null : c.id); }}>{c.name}</button></h3>
            <p>{c.focus[language]}</p>
            <a href={c.url} target="_blank" rel="noopener noreferrer">{t.visit} <span aria-hidden="true">↗</span></a>
          </article>)}
        </div>
        {selectedCreator && (
          <article className="gv-profile" id="gv-creator-profile" ref={profileRef} tabIndex={-1} aria-labelledby="gv-profile-name" onKeyDown={event => { if (event.key === "Escape") closeProfile(); }}>
            <div className="gv-profile-top">
              <span className="gv-eyebrow">{t.profile}</span>
              <button type="button" className="gv-profile-close" onClick={closeProfile} aria-label={t.close}>×</button>
            </div>
            <span className="gv-initials" aria-hidden="true">{selectedCreator.initials}</span>
            <h2 id="gv-profile-name">{selectedCreator.name}</h2>
            <p className="gv-eyebrow">{t.focus}</p>
            <p>{selectedCreator.focus[language]}</p>
            <p className="gv-profile-bio">{selectedCreator.bio?.[language] || selectedCreator.focus[language]}</p>
            <div className="gv-profile-links"><h3>{t.channels}</h3><div className="gv-channel-list">{(selectedCreator.channels || [{ label: t.visit, url: selectedCreator.url }]).map(channel => <a key={channel.url} href={channel.url} target="_blank" rel="noopener noreferrer">{channel.label} ↗</a>)}</div></div>
          </article>
        )}
        {!creators.length && <p role="status">{t.empty}</p>}
      </div>
      <div className="gv-closing"><span className="gv-eyebrow">PLAYNICE · GLOBAL VOICES</span><h2>{t.together}</h2><p>{t.closing}</p><span className="gv-signature" lang="en">Born in Montenegro. Built for the world.</span></div>
      <p className="gv-disclaimer">{t.disclaimer}</p>
    </section>
  );
}
