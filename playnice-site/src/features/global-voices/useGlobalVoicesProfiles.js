import { useEffect, useState, useCallback } from "react";

const EMPTY = Object.freeze([]);
const initial = {profiles:EMPTY,loadState:"loading",portraitsEnabled:false,indexingEnabled:false};
const valid = c=>c&&typeof c.id==="string"&&typeof c.name==="string"&&typeof c.focus?.en==="string"&&typeof c.focus?.sr==="string"&&typeof c.bio?.en==="string"&&typeof c.bio?.sr==="string";

// Reuse only confirmed public profiles within the mounted Global Voices session.
// A fresh route request still validates publication and launch flags.
export function cachedRoute(directory,slug){
  if(directory?.loadState!=="ready")return null;
  if(!slug)return directory;
  if(!directory.portraitsEnabled)return null;
  const profile=directory.profiles.find(c=>c.id===slug);
  return profile?{...directory,profiles:[profile],indexingEnabled:false}:null;
}

export function useGlobalVoicesProfiles(enabled, slug, prefetch = false) {
  const [snapshot,setSnapshot] = useState(initial);
  const [directory,setDirectory] = useState(null);
  const [revision,setRevision] = useState(0);
  const retry = useCallback(()=>setRevision(n=>n+1),[]);
  const requested = enabled || prefetch;
  const routeSlug = enabled ? slug : "";
  const key = requested ? JSON.stringify([routeSlug,revision,enabled]) : null;
  useEffect(()=>{
    if(!requested){setSnapshot(initial);setDirectory(null);return;}
    const controller = new AbortController();
    let active = true;
    const timer = setTimeout(()=>controller.abort(),6500);
    (async()=>{
      try {
        const response=await fetch("/api/global-voices"+(routeSlug?"?creator="+encodeURIComponent(routeSlug):""),{signal:controller.signal,cache:"no-store"});
        if(!response.ok)throw new Error("Unavailable");
        const data=await response.json();
        if(!Array.isArray(data.creators))throw new Error("Invalid response");
        const profiles=data.creators.filter(valid);
        const next={key,profiles,loadState:data.enabled===false?"disabled":"ready",portraitsEnabled:data.portraitsEnabled===true,indexingEnabled:data.indexingEnabled===true};
        if(active){
          setSnapshot(next);
          if(next.loadState==="disabled"||!next.portraitsEnabled)setDirectory(null);
          else if(!routeSlug)setDirectory(next);
          else setDirectory(old=>old?{...old,profiles:old.profiles.flatMap(c=>c.id===routeSlug?profiles.filter(p=>p.id===routeSlug):[c])}:null);
        }
      }catch{
        if(active){setDirectory(null);setSnapshot({key,...initial,loadState:"error"});}
      }finally{clearTimeout(timer);}
    })();
    return()=>{active=false;clearTimeout(timer);controller.abort();};
  },[requested,key,routeSlug]);
  const current = !enabled?initial:snapshot.key===key?snapshot:cachedRoute(directory,slug)||initial;
  return {profiles:current.profiles,loadState:current.loadState,portraitsEnabled:current.portraitsEnabled,indexingEnabled:current.indexingEnabled===true,retry};
}
