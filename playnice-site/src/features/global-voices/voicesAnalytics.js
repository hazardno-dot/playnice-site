import React,{useEffect,useRef,useState} from "react";
const endpoint="/api/global-voices-analytics";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isProductionHost=()=>typeof window!=="undefined"&&window.location.protocol==="https:"&&["www.playniceshop.me","playniceshop.me"].includes(window.location.hostname);
let availability=null;
function checkAvailability(){
 if(!isProductionHost())return Promise.resolve(false);
 if(!availability){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),3500);
  availability=fetch(endpoint,{signal:controller.signal,cache:"no-store",credentials:"same-origin"}).then(async res=>res.ok&&(await res.json()).enabled===true).catch(()=>false).finally(()=>clearTimeout(timer));
 }
 return availability;
}
export function useVoicesAnalytics(enabled){
 const [allowed,setAllowed]=useState(false);
 useEffect(()=>{
  let active=true;
  setAllowed(false);
  if(enabled&&isProductionHost())checkAvailability().then(ok=>{if(active)setAllowed(ok);});
  return()=>{active=false;};
 },[enabled]);
 return enabled&&allowed&&isProductionHost();
}
function sendEvent(connectionId,placement,kind){
 if(!isProductionHost()||!uuid.test(connectionId)||!["portrait","pdp"].includes(placement)||!window.crypto?.randomUUID)return;
 const eventId=window.crypto.randomUUID();
 const body=JSON.stringify({eventId,connectionId,placement,kind});
 // Best effort, no blocking UI and no repeat requests with new identifiers.
 void fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",keepalive:true,body}).catch(()=>{});
}
// Count only actual user activation of original source links.
export function trackVoicesOutbound(event,connectionId,placement,enabled){
 if(!enabled||!event?.nativeEvent?.isTrusted||event.defaultPrevented)return;
 if(event.type==="click"&&event.button!==0)return;
 if(event.type==="auxclick"&&event.button!==1)return;
 if(event.type!=="click"&&event.type!=="auxclick")return;
 try{sendEvent(connectionId,placement,"click");}catch{/* Navigation is never blocked by analytics. */}
}
export function TrackedConnection({connectionId,placement,enabled,seen,children}){
 const ref=useRef(null);
 useEffect(()=>{
  if(!enabled||!isProductionHost()||!uuid.test(connectionId)||!["portrait","pdp"].includes(placement)||!ref.current||typeof IntersectionObserver==="undefined")return;
  const key=placement+":"+connectionId;
  if(seen.current.has(key))return;
  let timer=null,observer=null,active=true,ratio=0;
  const clear=()=>{if(timer!==null){clearTimeout(timer);timer=null;}};
  const schedule=()=>{
   clear();
   if(!active||ratio<.5||document.visibilityState!=="visible"||seen.current.has(key))return;
   timer=setTimeout(()=>{
    timer=null;
    // Drain queued intersection changes before counting a full visible second.
    const pending=observer?.takeRecords()||[];
    if(pending.length){ratio=pending[pending.length-1].intersectionRatio;if(pending.some(e=>!e.isIntersecting||e.intersectionRatio<.5)){schedule();return;}}
    if(!active||ratio<.5||document.visibilityState!=="visible"||seen.current.has(key))return;
    seen.current.add(key);
    observer?.disconnect();
    sendEvent(connectionId,placement,"impression");
   },1000);
  };
  observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    ratio=entry.isIntersecting?entry.intersectionRatio:0;
    if(ratio<.5)clear();else if(timer===null)schedule();
   }
  },{threshold:[0,.5]});
  const visibility=()=>{
   clear();ratio=0;
   // Require a fresh intersection measurement after returning to the tab.
   observer.disconnect();
   if(document.visibilityState==="visible"&&ref.current&&!seen.current.has(key))observer.observe(ref.current);
  };
  document.addEventListener("visibilitychange",visibility);
  observer.observe(ref.current);
  return()=>{active=false;clear();observer.disconnect();document.removeEventListener("visibilitychange",visibility);};
 },[connectionId,placement,enabled,seen]);
 return <li ref={ref}>{children}</li>;
}
