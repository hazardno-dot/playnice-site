import React,{useEffect,useState} from "react";
import {supabase} from "./supabase";
const labels={closed:"PR closed without merge.",failed:"Storefront deployment failed. Open deployment for details.",production_build_ready:"Production commit build successful. Verify the live storefront.",awaiting_merge:"Preview build successful. Review and merge the PR.",production_pending:"Production deployment pending or building.",preview_pending:"Preview deployment pending or building."};
export default function PdpPublishingStatus({refreshKey}){
 const [job,setJob]=useState(null),[error,setError]=useState(""),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0);
 useEffect(()=>{let active=true,timer,controller;async function poll(){
  controller=new AbortController();
  try{const {data}=await supabase.auth.getSession();if(!data.session?.access_token)throw Error("Admin session required.");
   if(!active)return;
   const response=await fetch("/api/publish-gv-pdp-manifest",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+data.session.access_token},body:JSON.stringify({action:"status"}),signal:controller.signal});
   const payload=await response.json();if(!response.ok)throw Error("Publishing status unavailable.");
   if(!active)return;setJob(payload.job);setError("");setLoading(false);
   timer=setTimeout(poll,payload.job&&["preview_pending","production_pending","awaiting_merge"].includes(payload.job.stage)?15000:60000);
  }catch(e){if(active){setError(e.message);setLoading(false);timer=setTimeout(poll,60000);}}
 }poll();return()=>{active=false;clearTimeout(timer);controller?.abort();};},[refreshKey,retry]);
 return <section className="cc-gv-voting-panel" aria-label="PDP publishing status" style={{margin:"12px 0",padding:"16px",border:"1px solid rgba(180,154,101,.3)",borderRadius:12}}>
 <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PUBLISHING STATUS</small><h3>PDP Manifest Deployment</h3></div><button type="button" onClick={()=>setRetry(n=>n+1)}>Refresh status</button></div>
 <p role="status">{loading?"Checking publishing status…":error?"Status unavailable — last known result may be stale.":job?labels[job.stage]:"No manifest publishing history yet."}</p>
 {job&&<><p>PR #{job.number} · {job.products} fragrances · {job.connections} connections · {job.sha.slice(0,7)}</p><p>{job.draft&&!job.merged?"Draft PR · manual merge required":job.merged?"Merged into main":"Ready for review"}</p><div style={{display:"flex",gap:16,flexWrap:"wrap"}}><a href={job.prUrl} target="_blank" rel="noopener noreferrer">Open PR ↗</a>{job.checkUrl&&<a href={job.checkUrl} target="_blank" rel="noopener noreferrer">Open deployment ↗</a>}{job.stage==="production_build_ready"&&<a href="https://www.playniceshop.me" target="_blank" rel="noopener noreferrer">Verify live storefront ↗</a>}</div></>}
 </section>;
}
