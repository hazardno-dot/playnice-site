import React,{useRef} from "react";
import {TrackedConnection,useVoicesAnalytics,trackVoicesOutbound} from "./voicesAnalytics";
import {useFragranceConnections} from "./FragranceConnections";
import "./ProductVoices.css";

const platformNames={youtube:"YouTube",instagram:"Instagram",tiktok:"TikTok",website:"Web",other:"Original source"};
const types={en:{review:"Review",mention:"Mention",comparison:"Comparison",interview:"Interview",article:"Article"},sr:{review:"Recenzija",mention:"Pominjanje",comparison:"Poređenje",interview:"Intervju",article:"Članak"}};
const monograms={"daniel-rene":"DR","eau-derica":"EE","eau-d-erica":"EE","visionary-fragrances":"VF","noel-deyzel":"ND","hamza-saab":"HS","ag-fragrances":"AG","the-tanya-sway":"TS","gents-scents":"GS","curlyfragrance":"CF"};
function monogram(row){return monograms[row.creatorId]||row.creatorName.trim().split(/\s+/).slice(0,2).map(word=>word[0]||"").join("").toUpperCase();}
function PlatformIcon({platform}){
 return <svg className="pn-pv-platform-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{platform==="youtube"?<><rect x="3" y="5" width="18" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/></>:platform==="instagram"?<><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/></>:platform==="tiktok"?<><path d="M14 3v12a4 4 0 1 1-4-4M14 3c0 4 3 6 6 6"/></>:<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></>}</svg>;
}
export default function ProductVoices({productSlug,language="en"}){
 const lang=language==="sr"?"sr":"en";
 const sr=lang==="sr";
 const {rows,state}=useFragranceConnections("pdp",productSlug);
 const seenImpressions=useRef(new Set());
 const analyticsEnabled=useVoicesAnalytics(state==="ready"&&rows.length>0);
 if(state!=="ready"||!rows.length)return null;
 return <section className="pn-product-voices" aria-label={sr?"Global Voices — originalni sadržaj":"Global Voices — original content"}>
  <div className="pn-pv-heading"><span className="pn-pv-kicker">PLAYNICE · GLOBAL VOICES</span><h2>{sr?"Pogled iz drugog ugla.":"A different perspective."}</h2><p>{sr?"Jedan parfem. Različiti glasovi.":"One fragrance. Different voices."}</p></div>
  <ul data-count={Math.min(rows.length,3)}>{rows.slice(0,3).map(row=><TrackedConnection key={row.id} connectionId={row.id} placement="pdp" enabled={analyticsEnabled} seen={seenImpressions}>
   <div className="pn-pv-copy"><div className="pn-pv-identity"><span className="pn-pv-monogram" aria-hidden="true">{monogram(row)}</span><div><a className="pn-pv-creator" href={"/global-voices/"+row.creatorId}>{row.creatorName}</a><span className="pn-pv-meta"><PlatformIcon platform={row.platform}/>{platformNames[row.platform]} · {types[lang][row.contentType]}{row.language?" · "+row.language.toUpperCase():""}</span></div></div>
   <a className="pn-pv-source" href={row.url} onClick={event=>trackVoicesOutbound(event,row.id,"pdp",analyticsEnabled)} onAuxClick={event=>trackVoicesOutbound(event,row.id,"pdp",analyticsEnabled)} target="_blank" rel={row.placementType==="reciprocal"?"sponsored nofollow noopener noreferrer":"noopener noreferrer"}><span className="pn-pv-source-text">{row.title}</span><span className="pn-pv-arrow" aria-hidden="true">↗</span></a>
   {row.placementType==="reciprocal"&&<small className="pn-pv-disclosure">{sr?"Dogovorena uzajamna promocija.":"Agreed reciprocal promotion."}</small>}</div>
  </TrackedConnection>)}</ul>
  <p className="pn-pv-note">{sr?"Nezavisni sadržaj trećih strana. Prikaz ne znači da kreator podržava PlayNice.":"Independent third-party content. Inclusion does not imply endorsement of PlayNice."}</p>
 </section>;
}
