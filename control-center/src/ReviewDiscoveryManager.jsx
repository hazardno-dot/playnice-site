import React,{useEffect,useMemo,useRef,useState} from "react";
import {supabase} from "./supabase";
import {products} from "@shop/data/products/index.js";
import {buildCatalogIndex,matchVideo} from "../lib/review-discovery-matching.mjs";
import {scanBatch} from "../lib/review-discovery-batch.mjs";
import {loadCache,persistPage,clearCache} from "../lib/review-discovery-cache.mjs";
import {channelCoverage} from "../lib/review-discovery-coverage.mjs";
import {candidateDraft} from "../lib/review-discovery-transfer.mjs";
import GlobalYouTubeSearch from "./GlobalYouTubeSearch";
import FragranceConnectionsManager from "./FragranceConnectionsManager";
const catalogIndex=buildCatalogIndex(products);
export default function ReviewDiscoveryManager({creators,onNavigationGuard}){
 const [proposal,setProposal]=useState(null);
 const editorGuard=useRef(null);
 const draftRef=useRef(null);
 const candidateTrigger=useRef(null);
 useEffect(()=>{if(!proposal||!draftRef.current)return;const node=draftRef.current;node.focus({preventScroll:true});node.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});},[proposal]);
 const setEditorGuard=React.useCallback(guard=>{editorGuard.current=guard;},[]);
 function openCandidate(v,m,trigger){if(lock.current||editorGuard.current&&!editorGuard.current())return;try{const next=candidateDraft(v,m,creators,products);candidateTrigger.current=trigger;setProposal(next);setError("");}catch(e){setError(e.message);}}
 function closeCandidate(){if(editorGuard.current&&!editorGuard.current())return;setProposal(null);candidateTrigger.current?.focus();}
 const [rows,setRows]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [progress,setProgress]=useState(null),[scans,setScans]=useState({});
 const [cacheReady,setCacheReady]=useState(false);
 const [matchesOnly,setMatchesOnly]=useState(true),[productFilter,setProductFilter]=useState(""),[creatorFilter,setCreatorFilter]=useState(""),[category,setCategory]=useState("initial"),[depth,setDepth]=useState(3);
 const [mode,setMode]=useState("creator");
 const [workspace,setWorkspace]=useState("voices");
 const [globalWorking,setGlobalWorking]=useState(false);
 const globalLock=useRef(false);
 const globalWorkingChange=React.useCallback(value=>{globalLock.current=value;setGlobalWorking(value);},[]);
 const lock=useRef(false),stop=useRef(false),mounted=useRef(false);
 function chooseMode(next){setMode(next);setCreatorFilter("");setProductFilter("");setMatchesOnly(true);}
 function chooseCreator(id){setMode("creator");setCreatorFilter(id);setProductFilter("");setMatchesOnly(true);}

 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;stop.current=true;};},[]);
 useEffect(()=>{if(!onNavigationGuard)return;onNavigationGuard(()=>!lock.current&&!globalLock.current&&(!editorGuard.current||editorGuard.current()));return()=>onNavigationGuard(null);},[onNavigationGuard]);
 useEffect(()=>{if(!cacheReady)return;const timer=setInterval(()=>{const expired=Object.values(scans).some(s=>s.oldestFetchedAt&&Date.now()-s.oldestFetchedAt>=21*86400000);if(expired){stop.current=true;setCacheReady(false);setScans({});setRows(null);setError("Cache expired. Resolve channels again.");}},60000);return()=>clearInterval(timer);},[cacheReady,scans]);
 const matched=useMemo(()=>Object.values(scans).flatMap(s=>s.items.map(v=>({...v,creatorId:s.channel.creatorId,creatorName:s.channel.name,matches:matchVideo(v,catalogIndex)}))),[scans]);
 const visible=useMemo(()=>matched.filter(v=>(!creatorFilter||v.creatorId===creatorFilter)&&(!matchesOnly||v.matches.some(m=>(category!=="initial"||["Niche","Designer"].includes(m.category))&&(!productFilter||m.slug===productFilter)))&&(!productFilter||v.matches.some(m=>m.slug===productFilter))),[matched,matchesOnly,creatorFilter,category,productFilter]);
 async function request(route,body){
  const {data,error}=await supabase.auth.getSession();if(error||!data?.session?.access_token)throw Error("Admin session required.");
  const r=await fetch("/api/"+route,{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token,"Content-Type":"application/json"},body:JSON.stringify(body||{}),cache:"no-store"});
  const j=await r.json();if(!r.ok||!j.ok)throw Error(j.error||"Lookup failed.");return j;
 }
 async function run(){if(lock.current||editorGuard.current&&!editorGuard.current())return;setProposal(null);lock.current=true;setBusy(true);setError("");setRows(null);setScans({});setProgress(null);setCacheReady(false);
 try{const j=await request("review-discovery-channels");if(!Array.isArray(j.items))throw Error("Invalid registry response.");if(mounted.current)setRows(j.items);try{const cached=await loadCache(supabase,j.items);if(mounted.current){setScans(cached);setCacheReady(true);}}catch(e){if(mounted.current)setError(e.message+" Scanning remains session-only.");}}
 catch(e){if(mounted.current)setError(e.message||"Lookup failed.");}finally{lock.current=false;if(mounted.current)setBusy(false);}}
 async function scan(ids,pages=1){
  if(lock.current)return;lock.current=true;stop.current=false;setBusy(true);setError("");setProgress(null);
  try{const outcome=await scanBatch({ids,depth:pages,initial:scans,shouldStop:()=>stop.current||!mounted.current,fetchPage:async(creatorId,cursor)=>{const page=await request("review-discovery-videos",{creatorId,cursor});if(cacheReady)await persistPage(supabase,creatorId,cursor,page);return page;},onPage:(state,p)=>{if(mounted.current){setScans({...state});setProgress(p);}}});if(mounted.current){setScans(outcome.state);setProgress(outcome.progress);if(outcome.errors.length)setError(outcome.errors.join(" · "));}}
  catch(e){if(mounted.current)setError(e.message||"Discovery failed.");}finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 const resolved=rows?.filter(r=>r.status==="resolved")||[];
 const scope=mode!=="all"&&creatorFilter?resolved.filter(r=>r.creatorId===creatorFilter):resolved;
 const scanTargets=scope.filter(r=>!scans[r.creatorId]?.complete);
 const ready=mode==="all"||mode==="creator"&&!!creatorFilter||mode==="fragrance"&&!!productFilter;
 const scopeComplete=ready&&scope.length>0&&scanTargets.length===0;
 const scopedVideos=matched.filter(v=>scope.some(r=>r.creatorId===v.creatorId));
 const scopedCandidates=scopedVideos.filter(v=>v.matches.some(m=>category==="all"||["Niche","Designer"].includes(m.category))).length;
 const shownMatches=visible.filter(v=>v.matches.some(m=>(category==="all"||["Niche","Designer"].includes(m.category))&&(!productFilter||m.slug===productFilter))).length;
 const formatDuration=value=>{const m=/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value||"");if(!m)return value||"—";const h=Number(m[1]||0),min=Number(m[2]||0),sec=Number(m[3]||0);return (h?h+":"+String(min).padStart(2,"0"):String(min))+":"+String(sec).padStart(2,"0");};
 const total=matched.length,matchedCount=matched.filter(v=>v.matches.some(m=>category!=="initial"||["Niche","Designer"].includes(m.category))).length;
 return <article className="cc-gv-detail cc-gv-discovery">
 <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE EDITORIAL TOOLS</small><h2>Review Discovery</h2></div>{workspace==="voices"&&<button type="button" disabled={busy||globalWorking} onClick={run}>{busy?"Working…":"Resolve creator channels"}</button>}</div>
 <p>Curated public sources only. Metadata evidence is not editorial verification. Scan results can be restored from the private cache for up to 21 days. Scanning never creates or publishes editorial connections.</p>
 {error&&<p role="alert">{error}</p>}
 <div className="cc-gv-discovery-modes cc-gv-discovery-workspaces">{[["voices","Global Voices Discovery","Curated creator archives"],["global","YouTube Global Search","Search any public channel"]].map(([id,title,desc])=><button key={id} type="button" aria-pressed={workspace===id} disabled={busy||globalWorking} onClick={()=>{if(editorGuard.current&&!editorGuard.current())return;setProposal(null);setWorkspace(id);}}><strong>{title}</strong><span>{desc}</span></button>)}</div>
 {workspace==="global"&&<GlobalYouTubeSearch catalog={catalogIndex} request={request} busy={busy} knownChannels={resolved} onWorkingChange={globalWorkingChange}/>}
 {workspace==="voices"&&rows&&<>
 <div className="cc-gv-kpis cc-gv-discovery-kpis">{[["Creators",rows.length],["Resolved channels",resolved.length],["Needs attention",rows.length-resolved.length],["Scope videos scanned",scopedVideos.length],["Scope candidate videos",scopedCandidates]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
 <section className="cc-gv-discovery-search" aria-label="Discovery search">
 <div className="cc-gv-discovery-modes">{[["fragrance","By Fragrance","Find catalog evidence for one fragrance across resolved channels."],["creator","By Creator","Find catalog matches in one creator’s uploads."],["all","Scan All","Build a broader candidate pool across every resolved channel."]].map(([id,title,desc])=><button type="button" key={id} aria-pressed={mode===id} disabled={busy} onClick={()=>chooseMode(id)}><strong>{title}</strong><span>{desc}</span></button>)}</div>
 <div className="cc-gv-discovery-controls">
 <label>Catalog scope<select value={category} disabled={busy} onChange={e=>{setCategory(e.target.value);setProductFilter("");}}><option value="initial">Niche + Designer</option><option value="all">All categories</option></select></label>
 {mode!=="all"&&<label>Fragrance<select value={productFilter} disabled={busy} onChange={e=>setProductFilter(e.target.value)}><option value="">{mode==="fragrance"?"Choose a fragrance":"All fragrances"}</option>{catalogIndex.filter(p=>category==="all"||["Niche","Designer"].includes(p.category)).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>}
 {mode!=="all"&&<label>Creator<select value={creatorFilter} disabled={busy} onChange={e=>setCreatorFilter(e.target.value)}><option value="">{mode==="creator"?"Choose a creator":"All creators"}</option>{resolved.map(r=><option key={r.creatorId} value={r.creatorId}>{r.name}</option>)}</select></label>}
 <label>Scan depth<select value={depth} disabled={busy} onChange={e=>setDepth(Number(e.target.value))}><option value={1}>Quick · up to 50 per channel</option><option value={3}>Standard · up to 150 per channel</option><option value={5}>Deep · up to 250 per channel</option><option value={0}>Full archive · up to 100 pages per run</option></select></label>
 </div>
 <div className="cc-gv-discovery-actions"><button type="button" disabled={busy||!ready||!scanTargets.length} onClick={()=>scan(scanTargets.map(r=>r.creatorId),depth)}>{busy?"Scanning…":scopeComplete?"Channel history scanned":mode==="fragrance"?"Find fragrance candidates":mode==="creator"?"Find creator reviews":"Scan / continue all channels"}</button>{busy&&<button type="button" onClick={()=>{stop.current=true;}}>Stop after current request</button>}</div>
 <p>{mode==="fragrance"?"Fragrance search filters existing results and scans additional uploads in the selected channel scope. It is not a complete YouTube search.":mode==="creator"?"Only the selected creator is scanned; an optional fragrance narrows the results.":"All resolved channels are scanned in rotation."} {ready?(depth===0?"Scan until archive end or safety cap (100 pages / up to 5,000 video IDs per run). Continue if capped.":"Up to "+scanTargets.length*depth+" additional pages / "+scanTargets.length*depth*50+" video IDs in this run."):"Choose the search target to start."} Existing results are reused.</p>
 {progress&&<div className="cc-gv-discovery-progress" role="status"><progress aria-label="Scan run progress" value={progress.archiveComplete?Math.max(1,progress.maxPages):progress.pages} max={Math.max(1,progress.maxPages)}/><span>{progress.pages} / {progress.maxPages} page requests · {progress.archiveComplete?"Archive scan complete · 100%":progress.stopped?"Stopped":busy?"Scanning":progress.failed?"Run ended with errors · retry":progress.limitReached?"Safety cap reached · continue to resume":"Batch ended · continue if needed"} · {rows.find(r=>r.creatorId===progress.current)?.name||"—"}</span></div>}
 <div className="cc-gv-discovery-actions"><button type="button" disabled={busy||!cacheReady||!ready||!scope.length} onClick={async()=>{if(lock.current||editorGuard.current&&!editorGuard.current()||!window.confirm("Clear selected channel discovery cache and restart its scan? Editorial connections will not change."))return;lock.current=true;setBusy(true);try{const ids=scope.map(r=>r.creatorId);await clearCache(supabase,ids);setScans(old=>Object.fromEntries(Object.entries(old).filter(([id])=>!ids.includes(id))));setProgress(null);}catch(e){setError(e.message);}finally{lock.current=false;setBusy(false);}}}>Clear selected cache / refresh archive</button></div><p>{cacheReady?"Private cache enabled · select filters to search loaded results without API calls.":"Session-only mode · persistent cache unavailable."}</p>
 <div className="cc-gv-discovery-coverage"><h3>Channel coverage</h3><p>Session total: {total} videos · {matchedCount} candidates. Public upload totals are estimates for coverage; only the last playlist page confirms archive end.</p>{scope.map(r=>{const x=channelCoverage(r,scans[r.creatorId]);return <div key={r.creatorId} className="cc-gv-discovery-coverage-row"><strong>{r.name}</strong><span>{x.scanned.toLocaleString()} / {x.total===null?"Unknown":x.total.toLocaleString()} public videos</span><span>{x.complete?"Archive end reached":x.remaining===null?"Remaining unknown":"Est. remaining: "+x.remaining.toLocaleString()}</span>{x.percent!==null&&<progress aria-label={r.name+" estimated coverage"} value={x.percent} max={100}/>}</div>})}{!scope.length&&<p>Choose a creator to view coverage.</p>}</div>
 </section>
 <details className="cc-gv-discovery-registry"><summary>Channel registry · {resolved.length} / {rows.length} resolved</summary><div className="cc-gv-voting-table"><table><thead><tr><th>Creator</th><th>API result</th><th>Channel</th><th>Discovery</th></tr></thead><tbody>{rows.map(r=><tr key={r.creatorId}><td><strong>{r.name}</strong></td><td>{r.status==="resolved"?"Resolved · editorial review required":r.status.replaceAll("_"," ")}</td><td>{r.channelTitle||"—"}<small>{r.channelId}</small><a href={r.source} target="_blank" rel="noopener noreferrer">Original reference ↗</a></td><td>{r.status==="resolved"&&<><small>{scans[r.creatorId]?.items.length||0} / {r.publicVideoCount??"unknown"} public videos · {scans[r.creatorId]?.complete?"End reached":"Partial / not scanned"}</small><button type="button" disabled={busy} onClick={()=>chooseCreator(r.creatorId)}>Select creator</button></>}</td></tr>)}</tbody></table></div></details></>}
 {workspace==="voices"&&rows&&<section className="cc-gv-editor cc-gv-discovery-results"><h3>Editorial candidates</h3><p>{scopedVideos.length} videos in scan scope · {total} session total · {shownMatches} matching current selection · {catalogIndex.length} catalog entries.</p>
 <div className="cc-gv-suggestion-toolbar"><label><input type="checkbox" checked={matchesOnly} onChange={e=>setMatchesOnly(e.target.checked)}/> Catalog matches only</label>{mode==="all"&&<><label>Creator<select value={creatorFilter} onChange={e=>setCreatorFilter(e.target.value)}><option value="">All creators</option>{resolved.map(r=><option key={r.creatorId} value={r.creatorId}>{r.name}</option>)}</select></label><label>Fragrance<select value={productFilter} onChange={e=>setProductFilter(e.target.value)}><option value="">All fragrances</option>{catalogIndex.filter(p=>category==="all"||["Niche","Designer"].includes(p.category)).map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label></>}</div>
 {!total?<p>No uploads scanned yet. Choose a search mode and start.</p>:!visible.length?<p>No candidates in the scanned pages for this selection. Scan additional pages or change the selection.</p>:null}
 <p>{visible.length} shown</p><div className="cc-gv-discovery-candidates cc-gv-discovery-compact">{visible.map(v=><article key={v.creatorId+":"+v.id}><div className="cc-gv-discovery-video-head"><div><strong>{v.title}</strong><small>{v.creatorName} · {v.publishedAt.slice(0,10)} · {formatDuration(v.duration)}</small></div><a href={v.url} target="_blank" rel="noopener noreferrer">Open original ↗</a></div>{v.matches.filter(m=>(category==="all"||["Niche","Designer"].includes(m.category))&&(!productFilter||m.slug===productFilter)).map(m=><div className="cc-gv-discovery-match" key={m.slug}><div><strong>{m.name}</strong><small>{m.evidence.replaceAll("_"," ")} · Editorial review required</small></div><button type="button" disabled={busy} onClick={e=>openCandidate(v,m,e.currentTarget)}>Prepare draft</button></div>)}<details><summary>Description</summary><p>{v.description}</p></details></article>)}</div></section>}
 {proposal&&<section ref={draftRef} tabIndex={-1} className="cc-gv-editor cc-gv-discovery-inline-draft" aria-labelledby="gv-draft-title"><div className="cc-gv-voting-heading"><h3 id="gv-draft-title">Prepare draft · {creators.find(c=>c.id===proposal.creatorId)?.name}</h3><button type="button" onClick={closeCandidate}>Close editor</button></div><FragranceConnectionsManager key={proposal.creatorId+":"+proposal.draft.product_slug+":"+proposal.draft.source_url} creator={creators.find(c=>c.id===proposal.creatorId)} initialDraft={proposal.draft} discoveryMode onNavigationGuard={setEditorGuard} onDraftSaved={()=>{window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}}/></section>}
 </article>;
}
