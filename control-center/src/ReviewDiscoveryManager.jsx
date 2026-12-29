import "./review-discovery-card-actions.css";
import React,{useEffect,useMemo,useRef,useState} from "react";
import {supabase} from "./supabase";
import {products} from "@shop/data/products/index.js";
import {buildCatalogIndex,matchVideo} from "../lib/review-discovery-matching.mjs";
import {formatDuration,withDeadline} from "../lib/review-discovery-usability.mjs";
import {scanBatch} from "../lib/review-discovery-batch.mjs";
import {loadCache,persistPage,clearCache} from "../lib/review-discovery-cache.mjs";
import {channelCoverage} from "../lib/review-discovery-coverage.mjs";
import {candidateKey,resultPage,matchInChunks} from "../lib/review-discovery-results.mjs";
import {candidateDraft} from "../lib/review-discovery-transfer.mjs";
import {creatorCapabilities} from "../lib/creator-workflow.mjs";
import {globalCandidateProposal} from "../lib/youtube-creator-drafts.mjs";
import GlobalYouTubeSearch from "./GlobalYouTubeSearch";
import FragranceConnectionsManager from "./FragranceConnectionsManager";
const catalogIndex=buildCatalogIndex(products);
export default function ReviewDiscoveryManager({creators,onNavigationGuard,onCreatorRegistered}){
 const [proposal,setProposal]=useState(null);
 const [savedNotice,setSavedNotice]=useState("");
 const editorGuard=useRef(null);
 const draftRef=useRef(null);
 const candidateTrigger=useRef(null);
 useEffect(()=>{if(!proposal||!draftRef.current)return;const node=draftRef.current;let frame2;const frame=requestAnimationFrame(()=>{frame2=requestAnimationFrame(()=>{if(!node.isConnected)return;node.focus({preventScroll:true});node.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});});});return()=>{cancelAnimationFrame(frame);if(frame2)cancelAnimationFrame(frame2);};},[proposal]);
 const setEditorGuard=React.useCallback(guard=>{editorGuard.current=guard;},[]);
 function openCandidate(v,m,trigger){if(lock.current||editorGuard.current&&!editorGuard.current())return;try{const next=candidateDraft(v,m,creators,products);if(!creatorCapabilities(creators.find(c=>c.id===next.creatorId)).reviews)throw Error("Fragrance reviews are disabled for this creator.");candidateTrigger.current=trigger;setSavedNotice("");setProposal(next);setError("");}catch(e){setError(e.message);}}
 async function openGlobalCandidate(video,slug,trigger){
  if(lock.current||editorGuard.current&&!editorGuard.current())return;
  const registry=await request("review-discovery-channels");
  if(!Array.isArray(registry.items))throw Error("Channel registry unavailable.");
  const next=globalCandidateProposal(video,slug,products,registry.items,creators);
  let creator=creators.find(c=>c.id===next.creatorId);
  if(next.registration){
   if(!window.confirm("Register "+next.registration.name+" in the existing creator registry? The profile remains private, no contact or publication is authorized. Continue to prepare the review draft?"))return;
   const fields="id,name,editorial_payload,editorial_status,relationship_status,updated_at";
   let result=await supabase.from("gv_creators").insert(next.registration).select(fields).single();
   if(result.error?.code==="23505")result=await supabase.from("gv_creators").select(fields).eq("id",next.creatorId).single();
   if(result.error)throw Error(result.error.message||"Creator registration failed.");
   if(!result.data||result.data.id!==next.creatorId||!result.data.editorial_payload?.channels?.some(c=>c.url==="https://www.youtube.com/channel/"+video.channelId))throw Error("Creator identity conflict. Review the existing record.");
   creator={...result.data.editorial_payload,...result.data};
   onCreatorRegistered?.(result.data);
  }
  if(!creator)throw Error("Creator not available in editorial workspace.");
  if(!creatorCapabilities(creator).reviews)throw Error("Fragrance reviews are disabled for this creator.");
  next.creator=creator;
  if(!mounted.current)return;
  candidateTrigger.current=trigger;setSavedNotice("");setProposal(next);setError("");
 }
 function closeCandidate(){if(editorGuard.current&&!editorGuard.current())return;setProposal(null);candidateTrigger.current?.focus();}
 const [rows,setRows]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [progress,setProgress]=useState(null),[scans,setScans]=useState({});
 const [cacheReady,setCacheReady]=useState(false);
 const [searched,setSearched]=useState(false),[loaded,setLoaded]=useState([]),[matched,setMatched]=useState([]),[matching,setMatching]=useState(false),[excluded,setExcluded]=useState(new Set()),[page,setPage]=useState(1);
 const matchCache=useRef(new WeakMap());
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
 useEffect(()=>{if(!cacheReady)return;const timer=setInterval(()=>{const expired=Object.values(scans).some(s=>s.oldestFetchedAt&&Date.now()-s.oldestFetchedAt>=21*86400000);if(expired){stop.current=true;setCacheReady(false);setLoaded([]);setSearched(false);setScans({});setRows(null);setError("Cache expired. Resolve channels again.");}},60000);return()=>clearInterval(timer);},[cacheReady,scans]);
 const searchKey=JSON.stringify([mode,creatorFilter,productFilter,category]);
 useEffect(()=>{setExcluded(new Set());setPage(1);},[searchKey]);
 const validSelection=mode==="all"||mode==="creator"&&!!creatorFilter||mode==="fragrance"&&!!productFilter;
 const inputRows=useMemo(()=>searched&&validSelection?Object.values(scans).filter(s=>!creatorFilter||s.channel.creatorId===creatorFilter).flatMap(s=>s.items.map(v=>({v,channel:s.channel}))):[],[scans,searched,validSelection,creatorFilter]);
 useEffect(()=>{let active=true;if(!inputRows.length){setMatched([]);setMatching(false);return;}setMatching(true);
  matchInChunks(inputRows,({v,channel})=>{let matches=matchCache.current.get(v);if(!matches){matches=matchVideo(v,catalogIndex);matchCache.current.set(v,matches);}return {...v,creatorId:channel.creatorId,creatorName:channel.name,matches};},()=>active).then(result=>{if(active&&result){setMatched(result);setMatching(false);}}).catch(()=>{if(active){setMatched([]);setMatching(false);setError("Candidate matching failed. Retry search.");}});return()=>{active=false;};
 },[inputRows]);
 const visible=useMemo(()=>!searched||!validSelection||matching?[]:matched.filter(v=>(!creatorFilter||v.creatorId===creatorFilter)&&(!matchesOnly||v.matches.some(m=>(category!=="initial"||["Niche","Designer"].includes(m.category))&&(!productFilter||m.slug===productFilter)))&&(!productFilter||v.matches.some(m=>m.slug===productFilter))),[matched,matchesOnly,creatorFilter,category,productFilter,searched,validSelection,matching]);
 const paged=resultPage(visible,excluded,page);
 async function request(route,body){
  const {data,error}=await withDeadline(()=>supabase.auth.getSession(),10000,"Admin session");if(error||!data?.session?.access_token)throw Error("Admin session required.");
  return withDeadline(async signal=>{const r=await fetch("/api/"+route,{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token,"Content-Type":"application/json"},body:JSON.stringify(body||{}),cache:"no-store",signal});const j=await r.json();if(!r.ok||!j.ok)throw Error(j.error||"Lookup failed.");return j;},45000,"Discovery request");
 }
 async function run(){if(lock.current||editorGuard.current&&!editorGuard.current())return;setProposal(null);lock.current=true;setBusy(true);setError("");setRows(null);setScans({});setProgress(null);setCacheReady(false);setSearched(false);setLoaded([]);setMatched([]);setExcluded(new Set());setPage(1);
 try{const j=await request("review-discovery-channels");if(!Array.isArray(j.items))throw Error("Invalid registry response.");if(mounted.current){setRows(j.items);setCacheReady(true);}}
 catch(e){if(mounted.current)setError(e.message||"Lookup failed.");}finally{lock.current=false;if(mounted.current)setBusy(false);}}
 async function scan(ids,pages=1){
  if(lock.current||!ready||editorGuard.current&&!editorGuard.current())return;lock.current=true;stop.current=false;setBusy(true);setError("");setProgress(null);setSearched(true);
  try{let initial=scans;let persistent=cacheReady;const missing=scope.filter(r=>!loaded.includes(r.creatorId));if(missing.length&&persistent){try{const cached=await loadCache(supabase,missing);initial={...scans,...cached};if(mounted.current){setLoaded(old=>[...new Set([...old,...missing.map(r=>r.creatorId)])]);setScans(initial);}}catch(e){persistent=false;if(mounted.current){setCacheReady(false);setError((e.message||"Cache unavailable.")+" Scanning remains session-only.");}}}if(stop.current||!mounted.current)return;const targets=ids.filter(id=>!initial[id]?.complete);if(!targets.length)return;const outcome=await scanBatch({ids:targets,depth:pages,initial,shouldStop:()=>stop.current||!mounted.current,fetchPage:async(creatorId,cursor)=>{const page=await request("review-discovery-videos",{creatorId,cursor});if(persistent){try{await persistPage(supabase,creatorId,cursor,page);}catch(e){persistent=false;if(mounted.current){setCacheReady(false);setError((e.message||"Cache unavailable.")+" Scanning remains session-only.");}}}return page;},onPage:(_state,p)=>{if(mounted.current)setProgress(p);}});if(mounted.current){setScans(outcome.state);setProgress(outcome.progress);if(outcome.errors.length)setError(old=>[old,...outcome.errors].filter(Boolean).join(" · "));}}
  catch(e){if(mounted.current)setError(e.message||"Discovery failed.");}finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 const resolved=rows?.filter(r=>r.status==="resolved"&&creatorCapabilities(creators.find(c=>c.id===r.creatorId)).archiveDiscovery&&creatorCapabilities(creators.find(c=>c.id===r.creatorId)).reviews)||[];
 const scope=mode!=="all"&&creatorFilter?resolved.filter(r=>r.creatorId===creatorFilter):resolved;
 const scanTargets=scope.filter(r=>!scans[r.creatorId]?.complete);
 const ready=mode==="all"||mode==="creator"&&!!creatorFilter||mode==="fragrance"&&!!productFilter;
 const scopeComplete=ready&&scope.length>0&&scope.every(r=>loaded.includes(r.creatorId)||scans[r.creatorId]?.complete)&&scanTargets.length===0;
 const scopedVideos=(searched&&validSelection&&!matching?matched:[]).filter(v=>scope.some(r=>r.creatorId===v.creatorId));
 const scopedCandidates=scopedVideos.filter(v=>v.matches.some(m=>category==="all"||["Niche","Designer"].includes(m.category))).length;
 const shownMatches=visible.filter(v=>v.matches.some(m=>(category==="all"||["Niche","Designer"].includes(m.category))&&(!productFilter||m.slug===productFilter))).length;
 const total=Object.values(scans).reduce((n,s)=>n+s.items.length,0),matchedCount=(matching?[]:matched).filter(v=>v.matches.some(m=>category!=="initial"||["Niche","Designer"].includes(m.category))).length;
 return <article className="cc-gv-detail cc-gv-discovery">
 <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE EDITORIAL TOOLS</small><h2>Review Discovery</h2></div>{workspace==="voices"&&<button type="button" disabled={busy||globalWorking} onClick={run}>{busy?"Working…":"Resolve creator channels"}</button>}</div>
 <p>Curated public sources only. Metadata evidence is not editorial verification. Scan results can be restored from the private cache for up to 21 days. Scanning never creates or publishes editorial connections.</p>
 {error&&<p role="alert">{error}</p>}{savedNotice&&<p role="status">{savedNotice}</p>}
 <div className="cc-gv-discovery-modes cc-gv-discovery-workspaces">{[["voices","Global Voices Discovery","Curated creator archives"],["global","YouTube Global Search","Search any public channel"]].map(([id,title,desc])=><button key={id} type="button" aria-pressed={workspace===id} disabled={busy||globalWorking} onClick={()=>{if(editorGuard.current&&!editorGuard.current())return;setProposal(null);setWorkspace(id);}}><strong>{title}</strong><span>{desc}</span></button>)}</div>
 {workspace==="global"&&<GlobalYouTubeSearch catalog={catalogIndex} request={request} busy={busy} knownChannels={resolved} onWorkingChange={globalWorkingChange} onPrepareCandidate={openGlobalCandidate}/>}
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
 <div className="cc-gv-discovery-actions"><button type="button" disabled={busy||!ready||!scope.length} onClick={()=>scan(scope.map(r=>r.creatorId),depth)}>{busy?"Scanning…":scopeComplete?"Show cached candidates":mode==="fragrance"?"Find fragrance candidates":mode==="creator"?"Find creator reviews":"Scan / continue all channels"}</button>{busy&&<button type="button" onClick={()=>{stop.current=true;}}>Stop after current request</button>}</div>
 <p>{mode==="fragrance"?"Fragrance search filters existing results and scans additional uploads in the selected channel scope. It is not a complete YouTube search.":mode==="creator"?"Only the selected creator is scanned; an optional fragrance narrows the results.":"All resolved channels are scanned in rotation."} {ready?(depth===0?"Scan until archive end or safety cap (100 pages / up to 5,000 video IDs per run). Continue if capped.":"Up to "+scanTargets.length*depth+" additional pages / "+scanTargets.length*depth*50+" video IDs in this run."):"Choose the search target to start."} Existing results are reused.</p>
 {progress&&<div className="cc-gv-discovery-progress" role="status"><progress aria-label="Scan run progress" value={progress.archiveComplete?Math.max(1,progress.maxPages):progress.pages} max={Math.max(1,progress.maxPages)}/><span>{progress.pages} / {progress.maxPages} page requests · {progress.archiveComplete?"Archive scan complete · 100%":progress.stopped?"Stopped":busy?"Scanning":progress.failed?"Run ended with errors · retry":progress.limitReached?"Safety cap reached · continue to resume":"Batch ended · continue if needed"} · {rows.find(r=>r.creatorId===progress.current)?.name||"—"}</span></div>}
 <div className="cc-gv-discovery-actions"><button type="button" disabled={busy||!cacheReady||!ready||!scope.length} onClick={async()=>{if(lock.current||editorGuard.current&&!editorGuard.current()||!window.confirm("Clear selected channel discovery cache and restart its scan? Editorial connections will not change."))return;lock.current=true;setBusy(true);try{const ids=scope.map(r=>r.creatorId);await clearCache(supabase,ids);setScans(old=>Object.fromEntries(Object.entries(old).filter(([id])=>!ids.includes(id))));setLoaded(old=>old.filter(id=>!ids.includes(id)));setProgress(null);}catch(e){setError(e.message);}finally{lock.current=false;setBusy(false);}}}>Clear selected cache / refresh archive</button></div><p>{cacheReady?"Private cache enabled · loaded only when you start a search.":"Session-only mode · persistent cache unavailable."}</p>
 <div className="cc-gv-discovery-coverage"><h3>Channel coverage</h3><p>Session total: {total} videos · {matchedCount} candidates. Public upload totals are estimates for coverage; only the last playlist page confirms archive end.</p>{scope.map(r=>{const x=channelCoverage(r,scans[r.creatorId]);return <div key={r.creatorId} className="cc-gv-discovery-coverage-row"><strong>{r.name}</strong><span>{x.scanned.toLocaleString()} / {x.total===null?"Unknown":x.total.toLocaleString()} public videos</span><span>{x.complete?"Archive end reached":x.remaining===null?"Remaining unknown":"Est. remaining: "+x.remaining.toLocaleString()}</span>{x.percent!==null&&<progress aria-label={r.name+" estimated coverage"} value={x.percent} max={100}/>}</div>})}{!scope.length&&<p>Choose a creator to view coverage.</p>}</div>
 </section>
 <details className="cc-gv-discovery-registry"><summary>Channel registry · {resolved.length} / {rows.length} resolved</summary><div className="cc-gv-voting-table"><table><thead><tr><th>Creator</th><th>API result</th><th>Channel</th><th>Discovery</th></tr></thead><tbody>{rows.map(r=><tr key={r.creatorId}><td><strong>{r.name}</strong></td><td>{r.status==="resolved"?"Resolved · editorial review required":r.status.replaceAll("_"," ")}</td><td>{r.channelTitle||"—"}<small>{r.channelId}</small><a href={r.source} target="_blank" rel="noopener noreferrer">Original reference ↗</a></td><td>{r.status==="resolved"&&<><small>{scans[r.creatorId]?.items.length||0} / {r.publicVideoCount??"unknown"} public videos · {scans[r.creatorId]?.complete?"End reached":"Partial / not scanned"}</small><button type="button" disabled={busy} onClick={()=>chooseCreator(r.creatorId)}>Select creator</button></>}</td></tr>)}</tbody></table></div></details></>}
 {workspace==="voices"&&rows&&<section className="cc-gv-editor cc-gv-discovery-results"><h3>Editorial candidates</h3><p>{scopedVideos.length} videos in scan scope · {total} session total · {shownMatches} matching current selection · {catalogIndex.length} catalog entries.</p>
 <div className="cc-gv-suggestion-toolbar"><label><input type="checkbox" checked={matchesOnly} onChange={e=>setMatchesOnly(e.target.checked)}/> Catalog matches only</label>{mode==="all"&&<><label>Creator<select value={creatorFilter} onChange={e=>setCreatorFilter(e.target.value)}><option value="">All creators</option>{resolved.map(r=><option key={r.creatorId} value={r.creatorId}>{r.name}</option>)}</select></label><label>Fragrance<select value={productFilter} onChange={e=>setProductFilter(e.target.value)}><option value="">All fragrances</option>{catalogIndex.filter(p=>category==="all"||["Niche","Designer"].includes(p.category)).map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label></>}</div>
 {!searched||!validSelection?<p>Choose search criteria and start discovery.</p>:matching?<p role="status">Matching cached videos…</p>:!visible.length?<p>No candidates in the scanned pages for this selection. Scan additional pages or change the selection.</p>:null}
 <div className="cc-gv-discovery-actions"><span>{paged.count} candidates · {excluded.size} excluded</span><button type="button" disabled={!excluded.size} onClick={()=>{setExcluded(new Set());setPage(1);}}>Restore excluded</button></div><div className="cc-gv-discovery-candidates cc-gv-discovery-compact">{paged.items.map(v=>{const matches=v.matches.filter(m=>(category==="all"||["Niche","Designer"].includes(m.category))&&(!productFilter||m.slug===productFilter));return <article key={v.creatorId+":"+v.id} className="cc-gv-candidate-card"><div className="cc-gv-candidate-info"><strong>{v.title}</strong><small>{v.creatorName} · {v.publishedAt.slice(0,10)} · {formatDuration(v.duration)}</small><a className="cc-gv-original-link" href={v.url} target="_blank" rel="noopener noreferrer">Open original ↗</a><details><summary>Description</summary><p>{v.description}</p></details></div><div className="cc-gv-candidate-actions"><button className="cc-gv-candidate-exclude" type="button" aria-label={"Exclude "+v.title} title="Exclude from this search" onClick={()=>setExcluded(old=>new Set([...old,candidateKey(v)]))}>×</button></div>{matches.map(m=><React.Fragment key={m.slug}><div className="cc-gv-candidate-match"><strong>{m.name}</strong><small>{m.evidence.replaceAll("_"," ")} · Editorial review required</small></div><button className="cc-gv-candidate-prepare" type="button" disabled={busy} onClick={e=>openCandidate(v,m,e.currentTarget)}>Prepare draft</button></React.Fragment>)}</article>;})}</div>{paged.pages>1&&<div className="cc-gv-discovery-actions"><button type="button" disabled={paged.current===1} onClick={()=>setPage(paged.current-1)}>Previous</button><span>Page {paged.current} / {paged.pages}</span><button type="button" disabled={paged.current===paged.pages} onClick={()=>setPage(paged.current+1)}>Next</button></div>}</section>}
 {proposal&&<section ref={draftRef} tabIndex={-1} className="cc-gv-editor cc-gv-discovery-inline-draft" aria-labelledby="gv-draft-title"><div className="cc-gv-voting-heading"><h3 id="gv-draft-title">Prepare draft · {(proposal.creator||creators.find(c=>c.id===proposal.creatorId))?.name}</h3><button type="button" onClick={closeCandidate}>Close editor</button></div><FragranceConnectionsManager key={proposal.creatorId+":"+proposal.draft.product_slug+":"+proposal.draft.source_url} creator={(proposal.creator||creators.find(c=>c.id===proposal.creatorId))} initialDraft={proposal.draft} discoveryMode onNavigationGuard={setEditorGuard} onDraftSaved={()=>{setProposal(null);setSavedNotice("Review draft saved. Continue with the next candidate.");const trigger=candidateTrigger.current;requestAnimationFrame(()=>{if(trigger?.isConnected){trigger.focus({preventScroll:true});trigger.scrollIntoView({block:"nearest"});}});}}/></section>}
 </article>;
}
