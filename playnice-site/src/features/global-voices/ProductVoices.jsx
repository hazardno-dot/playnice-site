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
 const {rows,state,previewSeed}=useFragranceConnections("pdp",productSlug);
 const seenImpressions=useRef(new Set());
 const analyticsEnabled=useVoicesAnalytics(!previewSeed&&state==="ready"&&rows.length>0);
 if(state!=="ready"||!rows.length)return null;
 return <div className="pn-product-voices" role="group" aria-label={sr?"Global Voices — nezavisni sadržaj":"Global Voices — independent content"}>
  
  <div className="pn-pv-rail"><span className="pn-pv-label">{sr?<>VIDEO<br/>KREATORA</>:<>CREATOR<br/>VIDEOS</>}</span><ul>{rows.slice(0,3).map(row=>{
   const description=row.creatorName+" — "+platformNames[row.platform]+" · "+types[lang][row.contentType];
   return <TrackedConnection key={row.id} connectionId={row.id} placement="pdp" enabled={analyticsEnabled} seen={seenImpressions}>
    <a className="pn-pv-avatar" onTouchStart={event=>event.stopPropagation()} onTouchMove={event=>event.stopPropagation()} onTouchEnd={event=>event.stopPropagation()} onTouchCancel={event=>event.stopPropagation()} href={previewSeed?undefined:row.url} aria-disabled={previewSeed||undefined} title={description} aria-label={previewSeed?description:description+" — "+row.title} onClick={event=>{if(previewSeed){event.preventDefault();return;}trackVoicesOutbound(event,row.id,"pdp",analyticsEnabled);}} onAuxClick={event=>trackVoicesOutbound(event,row.id,"pdp",analyticsEnabled)} target="_blank" rel={row.placementType==="reciprocal"?"sponsored nofollow noopener noreferrer":"noopener noreferrer"}>
     <span className="pn-pv-monogram" aria-hidden="true">{monogram(row)}</span><span className="pn-pv-platform" data-platform={row.platform} aria-hidden="true"><PlatformIcon platform={row.platform}/></span>
    </a>
    {row.placementType==="reciprocal"&&<small className="pn-pv-disclosure">{sr?"Uzajamna promocija":"Reciprocal promotion"}</small>}
   </TrackedConnection>;
  })}</ul></div>
  <p className="pn-pv-note">{sr?"Video sadržaj kreatora ne podrazumeva njihovu preporuku PlayNicea.":"Creator videos do not imply endorsement of PlayNice."}</p>
 </div>;
}
