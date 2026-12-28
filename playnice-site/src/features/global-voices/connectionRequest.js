// One-shot initial PDP request. Never reused on subsequent navigation.
let initialRequest;
export function requestConnections(placement,slug,signal){
 const query=new URLSearchParams({[placement==="portrait"?"creator":"product"]:slug});
 return fetch("/api/global-voices-connections?"+query,{signal,cache:"no-store",credentials:"same-origin"}).then(response=>{
  if(!response.ok)throw Error("Unavailable");
  return response.json();
 });
}
export function preloadInitialPdp(pathname){
 const match=/^\/product\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/.exec(pathname);
 if(!match||match[1].length>160)return;
 const controller=new AbortController();
 const started=Date.now();
 const timer=setTimeout(()=>controller.abort(),6500);
 const promise=requestConnections("pdp",match[1],controller.signal).finally(()=>clearTimeout(timer));
 promise.catch(()=>{});
 initialRequest={slug:match[1],promise,started};
}
export function takeInitialPdp(placement,slug){
 const entry=initialRequest;
 initialRequest=undefined;
 return placement==="pdp"&&entry?.slug===slug&&Date.now()-entry.started<6500?entry.promise:null;
}
