import React, { useEffect, useState } from "react";
import { SEASONAL_GREETING } from "./seasonalGreetingConfig";
import { resolveCampaignPhase } from "./seasonalGreetingContract.mjs";
import "./SeasonalGreeting.css";

export default function SeasonalGreeting({lang,label,sublabel,onClick,promotionAllowed=true,onPromotionClick,globalVoicesAvailable=true}) {
  const [started,setStarted]=useState(Date.now);
  const [now,setNow]=useState(Date.now);
  const [reducedMotion,setReducedMotion]=useState(()=>typeof window!=="undefined"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(()=>{
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>setReducedMotion(media.matches);
    media.addEventListener?.("change",sync); sync();
    return ()=>media.removeEventListener?.("change",sync);
  },[]);
  useEffect(()=>{
    if(!promotionAllowed||reducedMotion)return undefined;
    const time=Date.now();
    setStarted(time);setNow(time);
    let timer;
    const sync=()=>{
      window.clearTimeout(timer);
      const current=Date.now();
      setNow(current);
      const {nextMs}=resolveCampaignPhase(SEASONAL_GREETING,current,time,globalVoicesAvailable);
      if(nextMs!==null)timer=window.setTimeout(sync,Math.max(1,Math.min(nextMs,2147483647)));
    };
    sync();document.addEventListener("visibilitychange",sync);
    return ()=>{window.clearTimeout(timer);document.removeEventListener("visibilitychange",sync);};
  },[promotionAllowed,reducedMotion,globalVoicesAvailable]);
  const campaign=promotionAllowed&&!reducedMotion?resolveCampaignPhase(SEASONAL_GREETING,now,started,globalVoicesAvailable).campaign:null;
  const action=campaign?.action||"none";
  const promotional=Boolean(campaign&&action!=="none");
  const copy=campaign?.copy[lang]||campaign?.copy.en;
  return <button type="button" className={`sticky-cta-main${promotional?" seasonal-cta-actionable":""}`} aria-label={promotional?copy.title+" — "+copy.subtitle:label+" — "+sublabel} onClick={promotional?()=>{if(Date.now()<Date.parse(campaign.endsAt))onPromotionClick(action);else onClick();}:onClick}>
    <span className="sticky-cta-copy seasonal-cta-copy" aria-hidden="true">
      <span className="seasonal-cta-standard"><strong>{label}</strong><small>{sublabel}</small></span>
      {copy&&<span className="seasonal-cta-festive"><strong>✧ {copy.title}</strong><small>{copy.subtitle}</small></span>}
    </span>
  </button>;
}
