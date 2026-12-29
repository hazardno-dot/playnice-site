import React, { useMemo, useState } from "react";
import "./GlobalVoices.css";
import editorialCopy from "./editorialCopy.json";
import { useGlobalVoicesVotes } from "./useGlobalVoicesVotes";
import CreatorSuggestionForm from "./CreatorSuggestionForm";
import FragranceConnections from "./FragranceConnections";
import {ArtCollection,ArtReader} from "./ShareYourArt";
import {readArtRoute} from "./artRoutes";

const copy = {
  en: { eyebrow: "An independent editorial initiative by PlayNice", intro: "Different voices. One shared passion.", description: "Discover the people who share our curiosity about fragrance, wherever in the world they call home.", explore: "Explore the voices", search: "Find a creator", visit: "Explore official channel", read: "Read the portrait", volume: "Vol. I — The First Nine", profile: "Editorial portrait", close: "Back to Global Voices", journey: "Professional journey", sources: "Editorial sources", missing: "Creator not found.", focus: "Fragrance focus", channels: "Official channels", empty: "No creators match your search.", together: "Let's grow together.", closing: "Fragrance has no borders. Neither does curiosity.", disclaimer: "PlayNice Global Voices is an independent editorial and community initiative. Inclusion does not imply affiliation, endorsement or partnership unless explicitly stated. Third-party content and trademarks belong to their respective rights holders." },
  sr: { eyebrow: "Nezavisna urednička inicijativa PlayNicea", intro: "Različiti glasovi. Jedna zajednička strast.", description: "Otkrijte ljude koji dele našu radoznalost prema mirisima, gde god da žive.", explore: "Otkrijte kreatore", search: "Pronađite kreatora", visit: "Istraži zvanični kanal", read: "Pročitaj portret", volume: "Vol. I — Prvih devet", profile: "Urednički portret", close: "Nazad na Global Voices", journey: "Profesionalni put", sources: "Urednički izvori", missing: "Kreator nije pronađen.", focus: "Parfemski fokus", channels: "Zvanični kanali", empty: "Nema kreatora koji odgovaraju pretrazi.", together: "Rastimo zajedno.", closing: "Mirisi ne poznaju granice. Ni radoznalost.", disclaimer: "PlayNice Global Voices je nezavisna urednička inicijativa i inicijativa zajednice. Uvrštavanje kreatora ne podrazumeva povezanost, podršku ili partnerstvo, osim kada je to izričito navedeno. Prava na sadržaj i zaštitne znakove trećih strana pripadaju njihovim nosiocima." }
};

const channelLabel = (label, language) => language === "sr" ? ({Website:"Sajt","All channels":"Svi kanali"}[label] || label) : label;

function CreatorMonogram({initials}) {
  return <span className="gv-initials gv-monogram" aria-hidden="true">
    <svg viewBox="0 0 100 100" fill="none" focusable="false">
      <g stroke="currentColor" strokeWidth=".55" opacity=".65">
        <circle cx="50" cy="50" r="46"/><ellipse cx="50" cy="50" rx="23" ry="46"/><ellipse cx="50" cy="50" rx="38" ry="46"/><ellipse cx="50" cy="50" rx="46" ry="21"/><ellipse cx="50" cy="50" rx="46" ry="37"/><path d="M4 50H96M50 4V96"/>
      </g>
      <text x="50" y="63" fill="currentColor" textAnchor="middle" fontFamily="Georgia, serif" fontSize="38">{initials}</text>
    </svg>
  </span>;
}
function EditorialSection({content, label, id}) {
  return <section className="gv-editorial-section" aria-labelledby={id}>
    <p className="gv-eyebrow">{label}</p>
    <h2 id={id}>{content.title}</h2>
    {content.subtitle&&<p className="gv-editorial-title">{content.subtitle}</p>}
    {content.body.split(/\n\s*\n/).map((paragraph,i)=><p key={i}>{paragraph}</p>)}
  </section>;
}
function Appreciation({creator, voting, language}) {
  const entry = voting.totals[creator.id];
  const sr = language === "sr";
  if (voting.status !== "ready" || !entry) return null;
  const active = entry.active;
  const label = sr ? (active ? "Podržano" : "Podrži") : (active ? "Appreciated" : "Appreciate");
  return <div className="gv-appreciation">
    <button className="gv-vote-button" type="button" aria-pressed={active} aria-label={label + " — " + creator.name} disabled={voting.pending !== null} onClick={()=>voting.toggle(creator.id,!active)}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill={active?"currentColor":"none"} stroke="currentColor" strokeWidth="1.6"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.9 8.5 8.8-8.5a5.5 5.5 0 0 0 0-7.8Z"/></svg>
      <span>{voting.pending === creator.id ? (sr?"Čuvanje…":"Saving…") : label}</span>
    </button>
    <span className="gv-vote-count" aria-live="polite">{new Intl.NumberFormat(sr?"sr-Latn":"en").format(entry.votes)} {sr?"glasova":entry.votes===1?"vote":"votes"}</span>
  </div>;
}
function VotingNotice({voting,language}) {
  if (!voting.error) return null;
  return <p className="gv-vote-notice" role="status">{voting.error==="rate_limited"?(language==="sr"?"Previše zahteva. Pokušajte ponovo za minut.":"Too many requests. Try again in a minute."):(language==="sr"?"Glasanje trenutno nije dostupno. Pokušajte ponovo.":"Voting is temporarily unavailable. Please try again.")}</p>;
}

export default function GlobalVoices({ lang = "en", creatorSlug = "", onNavigate, profiles = [], loadState = "loading", portraitsEnabled = false, onRetry, allowIntro = false }) {
  const language = lang === "sr" ? "sr" : "en";
  const t = copy[language];
  const [query, setQuery] = useState("");
  const voting = useGlobalVoicesVotes(loadState === "ready" && profiles.length > 0);
  const selectedCreator = profiles.find(c => c.id === creatorSlug);
  const navigate = (event, slug) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !onNavigate) return;
    event.preventDefault();
    onNavigate(slug);
  };
  const creators = useMemo(() => profiles.filter(c => (c.name + " " + c.focus[language]).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [language, query, profiles]);
  const statusMessage = loadState === "loading" ? (language === "sr" ? "Učitavanje kreatora…" : "Loading creators…") : loadState === "error" ? (language === "sr" ? "Global Voices trenutno nije dostupan." : "Global Voices is temporarily unavailable.") : "";
  const status = statusMessage && <div role="status"><p>{statusMessage}</p>{loadState === "error" && <button type="button" onClick={onRetry}>{language === "sr" ? "Pokušaj ponovo" : "Try again"}</button>}</div>;
  const artRoute = readArtRoute();
  if (artRoute) return <ArtReader key={artRoute.slug+":"+artRoute.requestedLanguage} language={language} {...artRoute}/>;
  if(loadState==="disabled")return <section className="global-voices gv-unavailable" aria-labelledby="gv-unavailable-title"><h1 id="gv-unavailable-title">{language==="sr"?"Sadržaj nije dostupan.":"Content unavailable."}</h1><a className="gv-back" href="/">{language==="sr"?"Nazad na PlayNice":"Back to PlayNice"}</a></section>;
  if(loadState!=="ready" && !(allowIntro && !creatorSlug && loadState==="loading"))return <section className="global-voices gv-route-loading" aria-busy={loadState==="loading"}>{status}</section>;
  if (creatorSlug) return (
    <section className="global-voices gv-portrait" aria-labelledby="gv-portrait-title">
      <a className="gv-back" href="/global-voices" onClick={event => navigate(event, "")}>← {t.close}</a>
      {statusMessage ? <><h1 id="gv-portrait-title">Global Voices.</h1>{status}</> : selectedCreator ? <>
        <header className="gv-portrait-hero">
          <p className="gv-eyebrow">PLAYNICE · GLOBAL VOICES</p>
          <CreatorMonogram initials={selectedCreator.initials}/>
          <h1 id="gv-portrait-title">{selectedCreator.name}</h1>
          {selectedCreator.editorialTitle?.[language]&&<p className="gv-editorial-title">{selectedCreator.editorialTitle[language]}</p>}<p className="gv-portrait-focus">{selectedCreator.focus[language]}</p>
          
          <Appreciation creator={selectedCreator} voting={voting} language={language}/>
          <VotingNotice voting={voting} language={language}/>
        </header>
        <article className="gv-portrait-story">
          <p className="gv-eyebrow">{t.profile}</p>
          <h2>{selectedCreator.editorialTitle?.[language] || t.journey}</h2>{selectedCreator.openingThought?.[language]&&<blockquote className="gv-opening-thought">{selectedCreator.openingThought[language]}</blockquote>}
          {(selectedCreator.bio?.[language] || selectedCreator.focus[language]).split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {selectedCreator.sources?.length > 0 && <details className="gv-portrait-sources"><summary>{t.sources}</summary><ul>{selectedCreator.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a></li>)}</ul></details>}
          <section className="gv-official-channels" aria-label={t.channels}><h3>{t.channels}</h3><div className="gv-channel-list">{(selectedCreator.channels || [{label:t.visit,url:selectedCreator.url}]).filter(channel=>channel.url).map(channel=><a key={channel.url} href={channel.url} target="_blank" rel="noopener noreferrer">{channelLabel(channel.label,language)} <span aria-hidden="true">↗</span></a>)}</div></section>
        </article>
        <FragranceConnections key={selectedCreator.id} creatorId={selectedCreator.id} language={language}/>
        <ArtCollection creatorId={selectedCreator.id} language={language}/>
        <div className="gv-portrait-return"><a className="gv-back" href="/global-voices" onClick={event=>navigate(event,"")}>← {t.close}</a></div>
      </> : <h1 id="gv-portrait-title">{t.missing}</h1>}
      {selectedCreator&&<><div className="gv-closing"><h2>{t.together}</h2><p>{t.closing}</p><span className="gv-signature" lang="en">Born in Montenegro. Built for the world.</span></div>
      <p className="gv-disclaimer">{t.disclaimer}</p></>}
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
      {(loadState==="ready"||allowIntro)&&<EditorialSection content={editorialCopy[language].manifesto} label={language==="sr"?"Naša filozofija":"The Manifesto"} id="gv-manifesto-title"/>}
      {loadState==="ready"&&<><div className="gv-directory">
        <div className="gv-toolbar">
          <div className="gv-directory-heading">{profiles.length===9&&<p className="gv-eyebrow">{t.volume}</p>}<h2>{t.explore}</h2></div>
          <label className="gv-search"><span className="gv-sr-only">{t.search}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg><input type="search" placeholder={t.search} value={query} onChange={e => setQuery(e.target.value)} /></label>
        </div>
        <div className="gv-grid">
          {creators.map(c => <article className="gv-card" key={c.id}>
            <CreatorMonogram initials={c.initials}/>
            <h3>{portraitsEnabled?<a className="gv-profile-trigger" href={`/global-voices/${c.id}`} onClick={event => navigate(event, c.id)}>{c.name}</a>:c.name}</h3>
            {c.editorialTitle?.[language]&&<p className="gv-editorial-title">{c.editorialTitle[language]}</p>}<p>{c.focus[language]}</p>
            <Appreciation creator={c} voting={voting} language={language}/>
            <div className="gv-card-actions">{portraitsEnabled&&<a className="gv-read-portrait" aria-label={`${t.read} — ${c.name}`} href={`/global-voices/${c.id}`} onClick={event=>navigate(event,c.id)}>{t.read} <span aria-hidden="true">→</span></a>}{c.url&&<a className="gv-secondary-channel" href={c.url} target="_blank" rel="noopener noreferrer">{t.visit} <span aria-hidden="true">↗</span></a>}</div>
          </article>)}
        </div>
        <VotingNotice voting={voting} language={language}/>
        {status || (!creators.length && <p role="status">{profiles.length ? t.empty : language === "sr" ? "Novi portreti stižu uskoro." : "New portraits are coming soon."}</p>)}
      </div>
      {loadState==="ready"&&<EditorialSection content={editorialCopy[language].share} label="Share Your Art" id="gv-share-title"/>}
      {loadState==="ready"&&portraitsEnabled&&<ArtCollection language={language}/>}
      {loadState==="ready"&&<CreatorSuggestionForm language={language}/>}
      <div className="gv-closing"><span className="gv-eyebrow">PLAYNICE · GLOBAL VOICES</span><h2>{t.together}</h2><p>{t.closing}</p><span className="gv-signature" lang="en">Born in Montenegro. Built for the world.</span></div>
      <p className="gv-disclaimer">{t.disclaimer}</p></>}
      {loadState==="loading"&&<div className="gv-sr-only" role="status">{statusMessage}</div>}
    </section>
  );
}
