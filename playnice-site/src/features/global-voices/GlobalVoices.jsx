import React, { useMemo, useState } from "react";
import "./GlobalVoices.css";

const copy = {
  en: { eyebrow: "An independent fragrance community", intro: "Different voices. One shared passion.", description: "Discover the people who share our curiosity about fragrance, wherever in the world they call home.", explore: "Explore the voices", search: "Find a creator", visit: "Explore channel", profile: "Creator profile", close: "Back to Global Voices", journey: "Professional journey", sources: "Editorial sources", missing: "Creator not found.", focus: "Fragrance focus", channels: "Official links", empty: "No creators match your search.", together: "Let's grow together.", closing: "Fragrance has no borders. Neither does curiosity.", disclaimer: "PlayNice Global Voices is an independent editorial and community initiative. Inclusion does not imply affiliation, endorsement or partnership unless explicitly stated. Third-party content and trademarks belong to their respective rights holders." },
  sr: { eyebrow: "Nezavisna parfemska zajednica", intro: "Različiti glasovi. Jedna zajednička strast.", description: "Otkrijte ljude koji dele našu radoznalost prema mirisima, gde god da žive.", explore: "Otkrijte kreatore", search: "Pronađite kreatora", visit: "Istraži kanal", profile: "Profil kreatora", close: "Nazad na Global Voices", journey: "Profesionalni put", sources: "Urednički izvori", missing: "Kreator nije pronađen.", focus: "Parfemski fokus", channels: "Zvanični linkovi", empty: "Nema kreatora koji odgovaraju pretrazi.", together: "Rastimo zajedno.", closing: "Mirisi ne poznaju granice. Ni radoznalost.", disclaimer: "PlayNice Global Voices je nezavisna urednička inicijativa i inicijativa zajednice. Uvrštavanje kreatora ne podrazumeva povezanost, podršku ili partnerstvo, osim kada je to izričito navedeno. Prava na sadržaj i zaštitne znakove trećih strana pripadaju njihovim nosiocima." }
};

export default function GlobalVoices({ lang = "en", creatorSlug = "", onNavigate, profiles = [], loadState = "loading", onRetry }) {
  const language = lang === "sr" ? "sr" : "en";
  const t = copy[language];
  const [query, setQuery] = useState("");
  const selectedCreator = profiles.find(c => c.id === creatorSlug);
  const navigate = (event, slug) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !onNavigate) return;
    event.preventDefault();
    onNavigate(slug);
  };
  const creators = useMemo(() => profiles.filter(c => (c.name + " " + c.focus[language]).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [language, query, profiles]);
  const statusMessage = loadState === "loading" ? (language === "sr" ? "Učitavanje kreatora…" : "Loading creators…") : loadState === "error" ? (language === "sr" ? "Global Voices trenutno nije dostupan." : "Global Voices is temporarily unavailable.") : "";
  const status = statusMessage && <div role="status"><p>{statusMessage}</p>{loadState === "error" && <button type="button" onClick={onRetry}>{language === "sr" ? "Pokušaj ponovo" : "Try again"}</button>}</div>;
  if (creatorSlug) return (
    <section className="global-voices gv-portrait" aria-labelledby="gv-portrait-title">
      <a className="gv-back" href="/global-voices" onClick={event => navigate(event, "")}>← {t.close}</a>
      {statusMessage ? <><h1 id="gv-portrait-title">Global Voices.</h1>{status}</> : selectedCreator ? <>
        <header className="gv-portrait-hero">
          <p className="gv-eyebrow">PLAYNICE · GLOBAL VOICES</p>
          <span className="gv-initials" aria-hidden="true">{selectedCreator.initials}</span>
          <h1 id="gv-portrait-title">{selectedCreator.name}</h1>
          <p className="gv-portrait-focus">{selectedCreator.focus[language]}</p>
          <div className="gv-channel-list" aria-label={t.channels}>{(selectedCreator.channels || [{ label: t.visit, url: selectedCreator.url }]).map(channel => <a key={channel.url} href={channel.url} target="_blank" rel="noopener noreferrer">{channel.label} ↗</a>)}</div>
        </header>
        <article className="gv-portrait-story">
          <p className="gv-eyebrow">{t.profile}</p>
          <h2>{t.journey}</h2>
          {(selectedCreator.bio?.[language] || selectedCreator.focus[language]).split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {selectedCreator.sources?.length > 0 && <details className="gv-portrait-sources"><summary>{t.sources}</summary><ul>{selectedCreator.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a></li>)}</ul></details>}
        </article>
      </> : <h1 id="gv-portrait-title">{t.missing}</h1>}
      <div className="gv-closing"><h2>{t.together}</h2><p>{t.closing}</p><span className="gv-signature" lang="en">Born in Montenegro. Built for the world.</span></div>
      <p className="gv-disclaimer">{t.disclaimer}</p>
    </section>
  );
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
            <h3><a className="gv-profile-trigger" href={`/global-voices/${c.id}`} onClick={event => navigate(event, c.id)}>{c.name}</a></h3>
            <p>{c.focus[language]}</p>
            {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer">{t.visit} <span aria-hidden="true">↗</span></a>}
          </article>)}
        </div>
        {status || (!creators.length && <p role="status">{profiles.length ? t.empty : language === "sr" ? "Novi portreti stižu uskoro." : "New portraits are coming soon."}</p>)}
      </div>
      <div className="gv-closing"><span className="gv-eyebrow">PLAYNICE · GLOBAL VOICES</span><h2>{t.together}</h2><p>{t.closing}</p><span className="gv-signature" lang="en">Born in Montenegro. Built for the world.</span></div>
      <p className="gv-disclaimer">{t.disclaimer}</p>
    </section>
  );
}
