import React, { useMemo, useState } from "react";
import { globalVoices } from "./globalVoices";
import "./GlobalVoices.css";

const copy = {
  en: { eyebrow: "An independent fragrance community", intro: "Different voices. One shared passion.", description: "Discover the people who share our curiosity about fragrance, wherever in the world they call home.", explore: "Explore the voices", search: "Find a creator", visit: "Visit official channel or website", empty: "No creators match your search.", together: "Let's grow together.", closing: "Fragrance has no borders. Neither does curiosity.", disclaimer: "PlayNice Global Voices is an independent editorial and community initiative. Inclusion does not imply affiliation, endorsement or partnership unless explicitly stated. Third-party content and trademarks belong to their respective rights holders." },
  sr: { eyebrow: "Nezavisna parfemska zajednica", intro: "Različiti glasovi. Jedna zajednička strast.", description: "Otkrijte ljude koji dele našu radoznalost prema mirisima, gde god da žive.", explore: "Otkrijte kreatore", search: "Pronađite kreatora", visit: "Posetite zvanični kanal ili sajt", empty: "Nema kreatora koji odgovaraju pretrazi.", together: "Rastimo zajedno.", closing: "Mirisi ne poznaju granice. Ni radoznalost.", disclaimer: "PlayNice Global Voices je nezavisna urednička inicijativa i inicijativa zajednice. Uvrštavanje kreatora ne podrazumeva povezanost, podršku ili partnerstvo, osim kada je to izričito navedeno. Prava na sadržaj i zaštitne znakove trećih strana pripadaju njihovim nosiocima." }
};

export default function GlobalVoices({ lang = "en" }) {
  const language = lang === "sr" ? "sr" : "en";
  const t = copy[language];
  const [query, setQuery] = useState("");
  const creators = useMemo(() => globalVoices.filter(c => (c.name + " " + c.focus[language]).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [language, query]);
  return (
    <section className="global-voices" aria-labelledby="global-voices-title">
      <header className="gv-hero">
        <p className="gv-eyebrow">{t.eyebrow}</p>
        <h1 id="global-voices-title">Global Voices.</h1>
        <p className="gv-intro">{t.intro}</p>
        <p className="gv-manifesto" lang="en">Born in Montenegro.<br />Built for the world.</p>
        <p className="gv-description">{t.description}</p>
      </header>
      <div className="gv-directory">
        <div className="gv-toolbar">
          <h2>{t.explore}</h2>
          <label className="gv-search">{t.search}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
        </div>
        <div className="gv-grid">
          {creators.map(c => <article className="gv-card" key={c.id}>
            <span className="gv-initials" aria-hidden="true">{c.initials}</span>
            <h3>{c.name}</h3>
            <p>{c.focus[language]}</p>
            <a href={c.url} target="_blank" rel="noopener noreferrer">{t.visit} <span aria-hidden="true">↗</span></a>
          </article>)}
        </div>
        {!creators.length && <p role="status">{t.empty}</p>}
      </div>
      <div className="gv-closing"><h2>{t.together}</h2><p>{t.closing}</p></div>
      <p className="gv-disclaimer">{t.disclaimer}</p>
    </section>
  );
}
