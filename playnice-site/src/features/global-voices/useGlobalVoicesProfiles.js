import { useEffect, useState, useCallback } from "react";

const EMPTY = Object.freeze([]);
const initial = {key:null,profiles:EMPTY,loadState:"loading",portraitsEnabled:false};

export function useGlobalVoicesProfiles(enabled, slug) {
  const [snapshot,setSnapshot] = useState(initial);
  const [revision,setRevision] = useState(0);
  const retry = useCallback(()=>setRevision(n=>n+1),[]);
  const key = enabled ? JSON.stringify([slug,revision]) : null;
  useEffect(()=>{
    if(!enabled){setSnapshot(initial);return;}
    const controller = new AbortController();
    let active = true;
    const timer = setTimeout(()=>controller.abort(),6500);
    setSnapshot({key,profiles:EMPTY,loadState:"loading"});
    (async()=>{
      try {
        const response=await fetch("/api/global-voices"+(slug?"?creator="+encodeURIComponent(slug):""),{signal:controller.signal,cache:"no-store"});
        if(!response.ok)throw new Error("Unavailable");
        const data=await response.json();
        if(!Array.isArray(data.creators))throw new Error("Invalid response");
        const profiles=data.creators.filter(c=>c&&typeof c.id==="string"&&typeof c.name==="string"&&typeof c.focus?.en==="string"&&typeof c.focus?.sr==="string"&&typeof c.bio?.en==="string"&&typeof c.bio?.sr==="string");
        if(active)setSnapshot({key,profiles,loadState:data.enabled===false?"disabled":"ready",portraitsEnabled:data.portraitsEnabled===true,indexingEnabled:data.indexingEnabled===true});
      }catch{
        if(active)setSnapshot({key,profiles:EMPTY,loadState:"error"});
      }finally{clearTimeout(timer);}
    })();
    return()=>{active=false;clearTimeout(timer);controller.abort();};
  },[enabled,key,slug]);
  const current = enabled && snapshot.key===key ? snapshot : initial;
  return {profiles:current.profiles,loadState:current.loadState,portraitsEnabled:current.portraitsEnabled,indexingEnabled:current.indexingEnabled===true,retry};
}
