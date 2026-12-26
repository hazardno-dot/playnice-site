import React, {useEffect,useRef,useState} from "react";

const endpoint="/api/global-voices-suggest";
const strings={
 en:{title:"Who inspires you?",intro:"Great voices deserve to be discovered. Tell us who you would like to see here.",name:"Creator name",channel:"Official channel or website",reason:"Why this creator? (Optional)",send:"Suggest a creator",sending:"Sending…",received:"Thank you. Your suggestion has been received for editorial review.",another:"Suggest another creator",invalid:"Please enter a creator name and a valid HTTPS channel link.",rate_limited:"You have reached the suggestion limit. Please try again tomorrow.",unavailable:"Suggestions are temporarily unavailable. Please try again.",privacy:"Please share only public professional links and information. Suggestions are reviewed privately and do not guarantee inclusion.",placeholder:"https://…"},
 sr:{title:"Ko vas inspiriše?",intro:"Sjajni glasovi zaslužuju da budu otkriveni. Recite nam koga biste voleli da vidite ovde.",name:"Ime kreatora",channel:"Zvanični kanal ili sajt",reason:"Zašto ovaj kreator? (Opciono)",send:"Predložite kreatora",sending:"Slanje…",received:"Hvala vam. Vaš predlog je primljen na urednički pregled.",another:"Predložite drugog kreatora",invalid:"Unesite ime kreatora i važeći HTTPS link kanala.",rate_limited:"Dostigli ste limit predloga. Pokušajte ponovo sutra.",unavailable:"Predlozi trenutno nisu dostupni. Pokušajte ponovo.",privacy:"Delite samo javne profesionalne linkove i informacije. Predlozi se pregledaju interno i ne garantuju uvrštavanje.",placeholder:"https://…"}
};
const initial={name:"",channelUrl:"",reason:""};
async function request(options={},signal){
 const controller=new AbortController();
 const abort=()=>controller.abort();
 if(signal?.aborted)controller.abort();else signal?.addEventListener("abort",abort,{once:true});
 const timer=setTimeout(abort,6500);
 try{
  const res=await fetch(endpoint,{credentials:"same-origin",cache:"no-store",...options,signal:controller.signal});
  const data=await res.json();
  if(!res.ok)throw new Error(["rate_limited","invalid"].includes(data?.status)?data.status:"unavailable");
  return data;
 }finally{clearTimeout(timer);signal?.removeEventListener("abort",abort);}
}
export default function CreatorSuggestionForm({language="en"}){
 const t=strings[language]||strings.en;
 const [available,setAvailable]=useState(false);
 const [draft,setDraft]=useState(initial);
 const [state,setState]=useState("idle");
 const [error,setError]=useState("");
 const busy=useRef(false);
 const requestId=useRef(null);
 const mounted=useRef(false);
 const submission=useRef(null);
 useEffect(()=>{
  mounted.current=true;
  const controller=new AbortController();
  request({},controller.signal).then(data=>{if(mounted.current&&!controller.signal.aborted)setAvailable(data?.status==="ok");}).catch(()=>{});
  return()=>{mounted.current=false;controller.abort();submission.current?.abort();};
 },[]);
 const edit=(key,value)=>{if(busy.current)return;requestId.current=null;setError("");setDraft(old=>({...old,[key]:value}));};
 const send=async event=>{
  event.preventDefault();
  if(busy.current||!available||state==="received")return;
  let url;
  try{url=new URL(draft.channelUrl.trim());if(url.protocol!=="https:"||url.username||url.password||url.port||!url.hostname.includes("."))throw Error();}
  catch{setError("invalid");return;}
  if(draft.name.trim().length<2||draft.name.trim().length>100||draft.reason.length>500||draft.channelUrl.length>500){setError("invalid");return;}
  busy.current=true;setState("sending");setError("");
  const controller=new AbortController();submission.current=controller;
  try{
   if(!requestId.current)requestId.current=window.crypto.randomUUID();
   const data=await request({method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:draft.name.trim(),channelUrl:url.href,reason:draft.reason.trim(),requestId:requestId.current,language})},controller.signal);
   if(data?.status!=="received")throw Error("unavailable");
   if(mounted.current&&!controller.signal.aborted){setState("received");setDraft(initial);requestId.current=null;}
  }catch(e){
   if(mounted.current&&!controller.signal.aborted){setState("idle");setError(["invalid","rate_limited"].includes(e.message)?e.message:"unavailable");}
  }finally{busy.current=false;submission.current=null;}
 };
 if(!available)return null;
 return <section className="gv-suggestion" aria-labelledby="gv-suggestion-title">
  <div className="gv-suggestion-intro"><p className="gv-eyebrow">PLAYNICE · GLOBAL VOICES</p><h2 id="gv-suggestion-title">{t.title}</h2><p>{t.intro}</p></div>
  {state==="received"?<div className="gv-suggestion-confirm"><p role="status">{t.received}</p><button type="button" onClick={()=>{setState("idle");setError("");}}>{t.another}</button></div>:<form onSubmit={send} className="gv-suggestion-form">
   <label>{t.name}<input required minLength={2} maxLength={100} value={draft.name} disabled={state==="sending"} onChange={e=>edit("name",e.target.value)}/></label>
   <label>{t.channel}<input required type="url" maxLength={500} placeholder={t.placeholder} value={draft.channelUrl} disabled={state==="sending"} onChange={e=>edit("channelUrl",e.target.value)}/></label>
   <label>{t.reason}<textarea rows={3} maxLength={500} value={draft.reason} disabled={state==="sending"} onChange={e=>edit("reason",e.target.value)}/><span className="gv-suggestion-limit">{draft.reason.length}/500</span></label>
   <p className="gv-suggestion-privacy">{t.privacy}</p>
   {error&&<p className="gv-suggestion-error" role="alert">{t[error]}</p>}
   <button type="submit" disabled={state==="sending"}>{state==="sending"?t.sending:t.send}</button>
  </form>}
 </section>;
}
