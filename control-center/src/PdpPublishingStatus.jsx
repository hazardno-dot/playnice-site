import DeploymentStatusWindow from "./DeploymentStatusWindow";
import React,{useEffect,useState} from "react";
import {supabase} from "./supabase";
const labels={closed:"PR closed without merge.",failed:"Storefront deployment failed. Open deployment for details.",production_build_ready:"Production commit build successful. Verify the live storefront.",awaiting_merge:"Preview build successful. Review and merge the PR.",production_pending:"Production deployment pending or building.",preview_pending:"Preview deployment pending or building."};
export default function PdpPublishingStatus({refreshKey,open,onClose,onOpen,onBlockingChange,requesting=false,expectedPr=null,publishError=""}){
 const [job,setJob]=useState(null),[error,setError]=useState(""),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0);
 const awaitingNew=expectedPr!==null&&(!job||job.number<expectedPr);
 const blocking=requesting||loading||!!error||awaitingNew||!!job&&!job.merged&&job.stage!=="closed"||job?.stage==="production_pending";
 useEffect(()=>{onBlockingChange?.(Boolean(blocking));},[blocking,onBlockingChange]);
 useEffect(()=>{let active=true,timer,controller;async function poll(){
  controller=new AbortController();
  try{const {data}=await supabase.auth.getSession();if(!data.session?.access_token)throw Error("Admin session required.");
   if(!active)return;
   const response=await fetch("/api/publish-gv-pdp-manifest",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+data.session.access_token},body:JSON.stringify({action:"status"}),signal:controller.signal});
   const payload=await response.json();if(!response.ok)throw Error("Publishing status unavailable.");
   if(!active)return;setJob(payload.job);setError("");setLoading(false);
   timer=setTimeout(poll,(expectedPr!==null&&(!payload.job||payload.job.number<expectedPr))||payload.job&&["preview_pending","production_pending","awaiting_merge"].includes(payload.job.stage)?15000:60000);
  }catch(e){if(active){setError(e.message);setLoading(false);timer=setTimeout(poll,60000);}}
 }poll();return()=>{active=false;clearTimeout(timer);controller?.abort();};},[refreshKey,retry,expectedPr]);
 const summary=requesting?"Preparing manifest…":publishError?publishError:awaitingNew?"Waiting for new PR status…":loading?"Checking status…":error?"Status unavailable":job?labels[job.stage]:"No publishing history yet.";
 const steps=job?[["Manifest generated","done"],["GitHub PR created","done"],["Preview deployment",job.previewState==="success"?"done":["failure","error"].includes(job.previewState)?"failed":job.stage==="closed"?"stopped":job.merged?"unknown":"pending"],["Merge into main",job.merged?"done":job.stage==="closed"?"stopped":job.stage==="awaiting_merge"?"pending":"waiting"],["Production build",job.stage==="production_build_ready"?"done":job.merged?(job.stage==="failed"?"failed":"pending"):"waiting"]]:[];
 return <>
 <div className="cc-deployment-indicator"><span role="status">{summary}</span><button type="button" onClick={onOpen}>Publishing status ↗</button></div>
 <DeploymentStatusWindow open={open} onClose={onClose} title="PDP Manifest Deployment" eyebrow="GLOBAL VOICES · PUBLISHING">
 <p role="status" className="cc-deployment-summary">{summary}</p>
 {job&&!requesting&&!awaitingNew&&!publishError&&<><div className="cc-deployment-metrics">{[["Fragrances",job.products],["Connections",job.connections],["Pull request","#"+job.number]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
 <ol className="cc-deployment-steps">{steps.map(([name,state])=><li key={name} data-state={state}><span aria-hidden="true">{state==="done"?"✓":state==="failed"?"!":state==="pending"?"◌":"○"}</span>{name}<small>{state}</small></li>)}</ol>
 <p>{job.draft&&!job.merged?"Draft PR · manual merge required":job.merged?"Merged into main":"Ready for review"} · {job.sha.slice(0,7)}</p>
 <div className="cc-deployment-links"><a href={job.prUrl} target="_blank" rel="noopener noreferrer">Open PR ↗</a>{job.checkUrl&&<a href={job.checkUrl} target="_blank" rel="noopener noreferrer">Open deployment ↗</a>}{job.stage==="production_build_ready"&&<a href="https://www.playniceshop.me" target="_blank" rel="noopener noreferrer">Verify live storefront ↗</a>}</div></>}
 {error&&<p role="alert">Last known result may be stale. Check GitHub before publishing again.</p>}
 <p className="cc-deployment-muted">Status updates automatically while Fragrance Connections is open. You can minimize this window and continue editing.</p>
 <button type="button" onClick={()=>setRetry(n=>n+1)}>Refresh status</button>
 </DeploymentStatusWindow></>;
}
