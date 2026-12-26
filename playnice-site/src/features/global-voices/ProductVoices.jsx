import React,{useState} from "react";
import {useFragranceConnections} from "./FragranceConnections";
import "./ProductVoices.css";

const platformNames={youtube:"YouTube",instagram:"Instagram",tiktok:"TikTok",website:"Web",other:"Original source"};
const types={en:{review:"Review",mention:"Mention",comparison:"Comparison",interview:"Interview",article:"Article"},sr:{review:"Recenzija",mention:"Pominjanje",comparison:"Poređenje",interview:"Intervju",article:"Članak"}};
export default function ProductVoices({productSlug,language="en"}){
 const lang=language==="sr"?"sr":"en";
 const sr=lang==="sr";
 const {rows,state,truncated}=useFragranceConnections("pdp",productSlug);
 const [expanded,setExpanded]=useState(false);
 if(state!=="ready"||!rows.length)return null;
 return <section className="pn-product-voices" aria-label={sr?"Global Voices — originalni sadržaj":"Global Voices — original content"}>
  <header><span className="pn-pv-kicker">PLAYNICE · GLOBAL VOICES</span><h2>{sr?"Pogled iz drugog ugla.":"A different perspective."}</h2><p>{sr?"Istraži originalni sadržaj kreatora o ovom parfemu.":"Explore original creator content about this fragrance."}</p></header>
  <ul>{rows.slice(0,expanded?rows.length:3).map(row=><li key={row.id}>
   <div className="pn-pv-copy"><a className="pn-pv-creator" href={"/global-voices/"+row.creatorId}>{row.creatorName}</a><span>{platformNames[row.platform]} · {types[lang][row.contentType]}{row.language?" · "+row.language.toUpperCase():""}</span>
   <a className="pn-pv-source" href={row.url} target="_blank" rel={row.placementType==="reciprocal"?"sponsored nofollow noopener noreferrer":"noopener noreferrer"}>{row.title} <span aria-hidden="true">↗</span></a>
   {row.placementType==="reciprocal"&&<small className="pn-pv-disclosure">{sr?"Link je deo dogovorene uzajamne promocije.":"Link is part of an agreed reciprocal promotion."}</small>}</div>
  </li>)}</ul>
  {rows.length>3&&<button type="button" className="pn-pv-more" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?(sr?"Prikaži manje":"Show less"):(sr?"Prikaži sve":"Show all")}</button>}
  {truncated&&<p className="pn-pv-note">{sr?"Dodatni sadržaj može biti dostupan.":"Additional content may be available."}</p>}
 </section>;
}
