// Isolated Chromium fixture run. Never connect this runner to a deployed site.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {build} from "vite";
import {chromium} from "playwright";
import {STRESS_CYCLES,NAVIGATION_SEQUENCE,lifecycleTrend} from "./lifecycle-trend.mjs";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const dist=path.join(root,"dist");
const origin="http://127.0.0.1:4179";
const fixture="https://diagnostics-fixture.supabase.co";
const userId="00000000-0000-4000-8000-000000000001";
const user={id:userId,aud:"authenticated",role:"authenticated",email:"fixture@example.invalid",app_metadata:{provider:"email"},user_metadata:{},created_at:"2026-01-01T00:00:00Z"};
const now=Math.floor(Date.now()/1000);
const b64=value=>Buffer.from(JSON.stringify(value)).toString("base64url");
const token=b64({alg:"HS256",typ:"JWT"})+"."+b64({sub:userId,role:"authenticated",aud:"authenticated",iat:now,exp:now+3600})+".fixture";
const session={access_token:token,refresh_token:"fixture-only",token_type:"bearer",expires_in:3600,expires_at:now+3600,user};
const cors={"access-control-allow-origin":origin,"access-control-allow-methods":"GET,HEAD,OPTIONS","access-control-allow-headers":"authorization,apikey,content-type,x-client-info,prefer,range,range-unit,accept,accept-profile,x-supabase-api-version","access-control-expose-headers":"content-range","content-type":"application/json","content-range":"*/0"};
const stats={fixtureReads:0,fixtureAssets:0,blockedWrites:0,blockedOther:0,blockedSockets:0,pageErrors:0};
const pixel=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=","base64");
const routeModules=[],checkpoints=[];
let browser,context,report=null,before=null,after=null,failure=null;

// Explicit fixture environment. No dotenv files or real Supabase credentials.
for(const key of Object.keys(process.env))if(key.startsWith("VITE_"))delete process.env[key];
process.env.VITE_SUPABASE_URL=fixture;
process.env.VITE_SUPABASE_PUBLISHABLE_KEY="fixture-publishable-key";
process.chdir(root);
function checkOrigin(url){return new URL(url).origin===origin;}
async function fixtureRoute(route){
  const req=route.request(),u=new URL(req.url()),method=req.method();
  const json=(value,status=200)=>route.fulfill({status,headers:cors,body:JSON.stringify(value)});
  if(u.origin===fixture){
    if(method==="OPTIONS")return route.fulfill({status:204,headers:cors});
    if(method!=="GET"&&method!=="HEAD"){stats.blockedWrites++;return json({error:"Fixture write blocked"},403);}
    stats.fixtureReads++;
    if(u.pathname==="/auth/v1/user")return json(user);
    if(u.pathname==="/rest/v1/admin_users"){
      const object=req.headers().accept?.includes("vnd.pgrst.object");
      return json(object?{user_id:userId}:[{user_id:userId}]);
    }
    if(u.pathname.startsWith("/rest/v1/")){
      if(method==="HEAD")return route.fulfill({status:200,headers:cors});
      return json([]);
    }
    return json({},404);
  }
  if(checkOrigin(req.url())){
    if(u.pathname.startsWith("/api/")){
      if(method!=="GET"&&method!=="HEAD"){stats.blockedWrites++;return json({error:"Fixture write blocked"},403);}
      stats.fixtureReads++;
      if(u.pathname==="/api/orders")return json({ok:true,orders:[],inventory:[],analytics:{},summary:{}});
      return json({ok:false,error:"Endpoint is not part of the fixture"},404);
    }
    if(method!=="GET"&&method!=="HEAD"){stats.blockedWrites++;return json({error:"Fixture write blocked"},403);}
    let file;
    try{
      const pathname=decodeURIComponent(u.pathname);
      file=path.resolve(dist,"."+ (pathname==="/"?"/index.html":pathname));
      if(file!==dist&&!file.startsWith(dist+path.sep))throw new Error("path outside fixture");
      const st=await fs.stat(file);
      if(st.isFile())return route.fulfill({path:file});
    }catch{}
    if(req.resourceType()==="image"){stats.fixtureAssets++;return route.fulfill({status:200,contentType:"image/png",body:pixel});}
    return route.fulfill({status:404,body:"Fixture resource unavailable"});
  }
  // No outbound HTTP: neutral stand-ins only for visual dependencies.
  if(method==="GET"&&req.resourceType()==="image"){stats.fixtureAssets++;return route.fulfill({status:200,contentType:"image/png",body:pixel});}
  if(method==="GET"&&req.resourceType()==="stylesheet"){stats.fixtureAssets++;return route.fulfill({status:200,contentType:"text/css",body:""});}
  if(method!=="GET"&&method!=="HEAD"&&method!=="OPTIONS")stats.blockedWrites++;else stats.blockedOther++;
  return route.abort("blockedbyclient");
}

const editorResults=[],networkResults=[];
async function editorFixture(){
  const ctx=await browser.newContext({serviceWorkers:"block",viewport:{width:1440,height:1000}});
  const stamp="2026-01-01T12:00:00Z", later="2026-01-01T12:01:00Z";
  const event=(id,caption)=>({id,source_type:"custom",source_id:id,event_type:"manual",status:"draft",created_at:stamp,updated_at:stamp,payload:{title:id},metadata:{},media:[],channels:["instagram_feed","facebook"],draft_content:{instagram_feed:{caption},facebook:{caption:"FB "+caption}}});
  let events=[event("fixture-a","Server A"),event("fixture-b","Server B")];
  const thread=(id,name)=>({id,participant_name:name,platform:"facebook",last_message_at:stamp,last_message_direction:"inbound",last_message_text:name,status:"open"});
  const threads=[thread("thread-a","Fixture Alice"),thread("thread-b","Fixture Bob")];
  const msg=(id,thread_id,body,sent_at=stamp)=>({id,thread_id,body,sent_at,direction:"inbound"});
  let messages={"thread-a":[msg("a1","thread-a","Alice old")],"thread-b":[msg("b1","thread-b","Bob old")]};
  let drafts=[{id:"draft-b",thread_id:"thread-b",status:"ready",body:"Assistant Bob",created_at:stamp,confidence:1}];
  const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
  let sourceHold=null,messageHold=null,unexpectedWrites=0,errors=0;
  const subscriptions=new Map();
  const reads=[];
  let candidateHold=null;
  const ids={next:0};
  const wait=async(predicate,label)=>{for(let i=0;i<200;i++){if(predicate())return;await new Promise(r=>setTimeout(r,50));}console.log("CC_EDITOR_FIXTURE_TIMEOUT "+label);assert.fail(label);};
  const bounded=async(promise,label)=>{let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label)),10000);})]);}finally{clearTimeout(timer);}};
  const pass=name=>{editorResults.push(name);console.log("CC_EDITOR_FIXTURE_PASS "+name);};
  const notify=async(table,record)=>{
    await wait(()=>[...subscriptions.values()].some(s=>s.bindings.some(b=>b.table===table&&(!b.filter||b.filter==="thread_id=eq."+record.thread_id))),"realtime subscription "+table);
    for(const [topic,s] of subscriptions){
      const matching=s.bindings.filter(b=>b.table===table&&(!b.filter||b.filter==="thread_id=eq."+record.thread_id));
      if(!matching.length)continue;
      const payload={ids:matching.map(b=>b.id),data:{schema:"public",table,type:"INSERT",commit_timestamp:later,columns:Object.entries(record).map(([name])=>({name,type:"text"})),record,old_record:{},errors:null}};
      s.ws.send(JSON.stringify(s.array?[s.joinRef,null,topic,"postgres_changes",payload]:{topic,event:"postgres_changes",ref:null,join_ref:s.joinRef,payload}));
    }
  };
  try{
    await ctx.routeWebSocket(/.*/,ws=>{
      ws.onMessage(raw=>{
        let m;try{m=JSON.parse(String(raw));}catch{return;}
        const array=Array.isArray(m);
        const {topic,event,ref,payload,join_ref:joinRef}=array?{join_ref:m[0],ref:m[1],topic:m[2],event:m[3],payload:m[4]}:m;
        const reply=response=>{const p={status:"ok",response};ws.send(JSON.stringify(array?[joinRef,ref,topic,"phx_reply",p]:{topic,event:"phx_reply",ref,join_ref:joinRef,payload:p}));};
        if(event==="phx_join"){
          const bindings=(payload?.config?.postgres_changes||[]).map(b=>({...b,id:++ids.next}));
          subscriptions.set(topic,{ws,bindings,array,joinRef:joinRef||ref});reply({postgres_changes:bindings});
          console.log("CC_EDITOR_FIXTURE_JOIN "+bindings.map(b=>b.table).join(","));
        }else if(event==="phx_leave"){subscriptions.delete(topic);reply({});}else if(event==="heartbeat")reply({});
      });
    });
    await ctx.route("**/*",async route=>{
      const req=route.request(),u=new URL(req.url()),method=req.method();
      const json=value=>route.fulfill({status:200,headers:{...cors,"access-control-allow-methods":"GET,HEAD,POST,OPTIONS"},body:JSON.stringify(value)});
      if(u.origin===fixture){
        if(method==="OPTIONS")return route.fulfill({status:204,headers:{...cors,"access-control-allow-methods":"GET,HEAD,POST,OPTIONS"}});
        if(u.pathname==="/auth/v1/token"&&method==="POST")return json(session);
        if(method==="GET"){
          if(u.pathname.startsWith("/rest/v1/"))reads.push({table:u.pathname.split("/").at(-1),select:u.searchParams.get("select"),id:u.searchParams.get("id"),status:u.searchParams.get("status")});
          if(u.pathname==="/rest/v1/social_events"){
            if(u.searchParams.has("id"))return json(events.filter(row=>row.id===u.searchParams.get("id").replace(/^eq\./,"")));
            if(u.searchParams.has("status")){
              if(candidateHold)await candidateHold.promise;
              return json(events.filter(row=>["ready","scheduled"].includes(row.status)));
            }
            return json(events);
          }
          if(u.pathname==="/rest/v1/social_inbox_threads")return json(threads);
          if(u.pathname==="/rest/v1/social_inbox_drafts")return json(drafts);
          if(u.pathname==="/rest/v1/social_inbox_messages"){
            const id=u.searchParams.get("thread_id")?.replace(/^eq\./,"");
            const rows=messages[id]||[];
            if(id==="thread-a"&&messageHold){const hold=messageHold;messageHold=null;hold.started.resolve();await hold.release.promise;await json(rows);hold.finished.resolve();return;}
            return json(rows);
          }
        }
      }
      if(u.origin===origin&&u.pathname==="/api/social-source-catalog"&&method==="GET"){
        if(u.searchParams.get("source_type")==="hero"&&sourceHold){const hold=sourceHold;sourceHold=null;hold.started.resolve();await hold.release.promise;await json({items:[{key:"old-hero",title:"Old Hero"}]});hold.finished.resolve();return;}
        return json({items:[{id:"new-journal",title:"Fresh Journal"}]});
      }
      if(u.origin===origin&&method==="POST"&&["/api/social-reconcile-published","/api/social-inbox-sync"].includes(u.pathname))return json({ok:true,reconciled:0,results:{}});
      if(u.origin===origin&&method==="GET"&&u.pathname==="/api/social-inbox-webhook-manage")return json({ok:true});
      if(!["GET","HEAD","OPTIONS"].includes(method))unexpectedWrites++;
      return fixtureRoute(route);
    });
    await ctx.addInitScript(({origin,session})=>{if(location.origin===origin)localStorage.setItem("sb-diagnostics-fixture-auth-token",JSON.stringify(session));},{origin,session});
    const page=await ctx.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror",()=>errors++);
    await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
    await page.locator(".topbar h1").filter({hasText:/^Overview$/}).waitFor();
    const networkPass=(name,details)=>{networkResults.push({name,...details});console.log("CC_NETWORK_FIXTURE_PASS "+JSON.stringify(networkResults.at(-1)));};
    await wait(()=>[...subscriptions.keys()].some(topic=>topic.endsWith(":shell-draft-summary")),"shell consolidated subscription");
    await wait(()=>reads.some(r=>r.table==="product_drafts"&&r.select?.includes("review_status")&&r.select.includes("payload")),"initial combined product read");
    await page.waitForTimeout(500);
    assert.equal(reads.filter(r=>r.table==="social_events").length,0,"Social candidate reads while Overview active");
    assert.equal([...subscriptions.values()].filter(s=>s.bindings.some(b=>b.table==="social_events")).length,0,"Social subscriptions while Overview active");
    networkPass("social-idle",{reads:0,subscriptions:0});
    const shell=[...subscriptions.entries()].find(([topic])=>topic.endsWith(":shell-draft-summary"));
    assert.deepEqual(shell[1].bindings.map(b=>b.table).sort(),["hero_drafts","journal_drafts","note_drafts","product_drafts"]);
    const mark=reads.length;
    const binding=shell[1].bindings.find(b=>b.table==="product_drafts");
    const payload={ids:[binding.id],data:{schema:"public",table:"product_drafts",type:"UPDATE",commit_timestamp:later,columns:[{name:"product_slug",type:"text"}],record:{product_slug:"fixture-product"},old_record:{},errors:null}};
    shell[1].ws.send(JSON.stringify(shell[1].array?[shell[1].joinRef,null,shell[0],"postgres_changes",payload]:{topic:shell[0],event:"postgres_changes",ref:null,join_ref:shell[1].joinRef,payload}));
    await wait(()=>reads.slice(mark).some(r=>r.table==="product_drafts"&&r.select?.includes("payload")&&r.select.includes("review_status")),"targeted shell refresh");
    await page.waitForTimeout(500);
    const changed=reads.slice(mark).filter(r=>["product_drafts","hero_drafts","journal_drafts","note_drafts"].includes(r.table));
    assert.equal(changed.filter(r=>r.table==="product_drafts"&&r.select?.includes("payload")&&r.select.includes("review_status")).length,1);
    assert.equal(changed.filter(r=>r.table!=="product_drafts").length,0);
    networkPass("shell-targeted-refresh",{combinedProductReads:1,unrelatedDraftReads:0,shellChannels:1});
    candidateHold=deferred();
    const candidateStart=reads.length;
    await page.locator(".cc-primary-nav").getByRole("button",{name:"Social",exact:true}).click();
    await page.locator(".topbar h1").filter({hasText:/^Social$/}).waitFor();
    await wait(()=>reads.slice(candidateStart).some(r=>r.table==="social_events"&&r.status?.includes("ready")),"publish candidate read");
    await page.waitForTimeout(500);
    const candidates=reads.slice(candidateStart).filter(r=>r.table==="social_events"&&r.status?.includes("ready"));
    assert.equal(candidates.length,1,"Three concurrent publish consumers must share one SELECT");
    candidateHold.resolve();candidateHold=null;
    networkPass("social-candidate-dedup",{candidateReads:candidates.length});
    const campaign=id=>page.locator('[data-social-event-id="'+id+'"]');
    const caption=page.locator(".social-channel-card").filter({has:page.getByText("Instagram Feed",{exact:true})}).locator("textarea");
    const fb=page.locator(".social-channel-card").filter({has:page.getByText("Facebook",{exact:true})}).locator("textarea");
    const value=async(loc,expected)=>{await page.waitForFunction(({selector,expected})=>[...document.querySelectorAll(selector)].some(e=>e.value===expected),{selector:"textarea",expected});assert.equal(await loc.inputValue(),expected);};
    await campaign("fixture-a").click();
    await value(caption,"Server A");
    await caption.fill("Local A edit");
    events=[{...events[0],updated_at:later,draft_content:{instagram_feed:{caption:"Server A new"},facebook:{caption:"FB refreshed"}}},events[1]];
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent("playnice:social-media-updated")));
    await value(fb,"FB refreshed");
    await value(caption,"Local A edit");
    pass("caption-refresh");
    await campaign("fixture-b").click();await value(caption,"Server B");
    await wait(()=>reads.some(r=>r.table==="social_events"&&r.id==="eq.fixture-b"),"selected event lookup");
    networkPass("social-exact-identity",{eventId:"fixture-b"});
    await caption.fill("Local B edit");
    await campaign("fixture-a").click();await value(caption,"Local A edit");
    await campaign("fixture-b").click();await value(caption,"Local B edit");
    pass("campaign-switch");
    const hold=sourceHold={started:deferred(),release:deferred(),finished:deferred()};
    await page.getByRole("button",{name:"Hero",exact:true}).last().click();
    await bounded(hold.started.promise,"source request not started");
    await page.getByRole("dialog",{name:"Create hero post"}).getByRole("button",{name:"Close",exact:true}).click();
    await page.getByRole("button",{name:"Journal",exact:true}).last().click();
    const journal=page.getByRole("dialog",{name:"Create journal post"});
    await journal.getByText("Fresh Journal",{exact:true}).waitFor();
    hold.release.resolve();await bounded(hold.finished.promise,"source response not finished");
    await page.waitForTimeout(300);
    assert.equal(await journal.getByText("Old Hero",{exact:true}).count(),0);
    await journal.getByText("Fresh Journal",{exact:true}).waitFor();
    await journal.getByRole("button",{name:"Close",exact:true}).click();
    pass("picker-close");
    await page.locator(".cc-secondary-nav").getByRole("button",{name:"Inbox",exact:true}).click();
    await wait(()=>[...subscriptions.values()].every(s=>s.bindings.every(b=>b.table!=="social_events")),"Social subscriptions removed after navigation");
    const afterSocial=reads.length;
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent("playnice:social-state-updated")));
    await page.waitForTimeout(400);
    assert.equal(reads.slice(afterSocial).filter(r=>r.table==="social_events").length,0);
    networkPass("social-cleanup",{readsAfterExit:0,subscriptionsAfterExit:0});
    const alice=page.locator(".social-inbox-list button").filter({hasText:"Fixture Alice"});
    const bob=page.locator(".social-inbox-list button").filter({hasText:"Fixture Bob"});
    const body=page.locator(".social-inbox-messages");
    const reply=page.locator(".social-inbox-reply-composer textarea");
    const send=page.getByRole("button",{name:"Approve & Send",exact:true});
    await bob.click();await body.getByText("Bob old",{exact:true}).waitFor();
    await value(reply,"Assistant Bob");
    const pending=messageHold={started:deferred(),release:deferred(),finished:deferred()};
    await alice.click();await bounded(pending.started.promise,"conversation request not started");
    await bob.click();await body.getByText("Bob old",{exact:true}).waitFor();
    pending.release.resolve();await bounded(pending.finished.promise,"conversation response not finished");
    await page.waitForTimeout(300);
    assert.equal(await body.getByText("Alice old",{exact:true}).count(),0);
    await value(reply,"Assistant Bob");
    pass("inbox-selection");
    await page.waitForFunction(()=>!document.querySelector(".social-inbox-reply-actions button")?.disabled);
    await reply.fill("Manual Bob edit");
    messages["thread-b"]=[msg("b2","thread-b","Bob new",later),...messages["thread-b"]];
    await notify("social_inbox_messages",messages["thread-b"][0]);
    await body.getByText("Bob new",{exact:true}).waitFor();
    await value(reply,"Manual Bob edit");
    pass("inbox-dirty-reply");
    const review=page.getByRole("button",{name:"Review latest message and keep my text"});
    await review.waitFor();
    assert.equal(await send.isDisabled(),true);
    await review.click();
    await page.waitForFunction(()=>!document.querySelector(".social-inbox-reply-actions button")?.disabled);
    await value(reply,"Manual Bob edit");
    pass("inbox-review-gate");
    assert.equal(unexpectedWrites,0,"unexpected active fixture writes");
    assert.equal(errors,0,"active fixture page errors");
  }finally{await ctx.close();}
}

async function measure(cdp){
  await cdp.send("HeapProfiler.collectGarbage");
  const [dom,heap,perf]=await Promise.all([cdp.send("Memory.getDOMCounters"),cdp.send("Runtime.getHeapUsage"),cdp.send("Performance.getMetrics")]);
  const keys=new Set(["TaskDuration","ScriptDuration","LayoutCount","RecalcStyleCount"]);
  return {dom,heap:{usedBytes:heap.usedSize,totalBytes:heap.totalSize},performance:Object.fromEntries(perf.metrics.filter(x=>keys.has(x.name)).map(x=>[x.name,x.value]))};
}
async function nav(page,group,module=group){
  const primary=page.locator(".cc-primary-nav").getByRole("button",{name:group,exact:true});
  await primary.click();
  if(module!==group)await page.locator(".cc-secondary-nav").getByRole("button",{name:module,exact:true}).click();
  await page.locator(".topbar h1").filter({hasText:new RegExp("^"+module+"$")}).waitFor({state:"visible",timeout:10000});
  routeModules.push(module);
  await page.waitForTimeout(1200);
}
try{
  await build({root,envFile:false,mode:"diagnostics",logLevel:"warn"});
  browser=await chromium.launch({headless:true,args:["--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1"]});
  context=await browser.newContext({serviceWorkers:"block",acceptDownloads:true,viewport:{width:1440,height:1000}});
  // Fail closed if socket interception is unavailable. No route calls connectToServer/continue.
  assert.equal(typeof context.routeWebSocket,"function","WebSocket routing required");
  await context.routeWebSocket(/.*/,ws=>{stats.blockedSockets++;ws.close({code:1000,reason:"fixture-only"});});
  await context.route("**/*",fixtureRoute);
  await context.addInitScript(({origin,session})=>{if(location.origin===origin)localStorage.setItem("sb-diagnostics-fixture-auth-token",JSON.stringify(session));},{origin,session});
  const page=await context.newPage();
  page.on("pageerror",()=>stats.pageErrors++);
  await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
  await page.locator(".cc-primary-nav").getByRole("button",{name:"System",exact:true}).waitFor({timeout:30000});
  await nav(page,"System","Technical Diagnostics");
  const cdp=await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  await page.getByRole("button",{name:"Start passive capture",exact:true}).click();
  await page.waitForTimeout(500);
  before=await measure(cdp);
  checkpoints.push({cycle:0,phase:"cold",measurement:before});
  for(let cycle=1;cycle<=STRESS_CYCLES;cycle++){
    for(const [group,module] of NAVIGATION_SEQUENCE){
      await nav(page,group,module);
      if(module!=="Technical Diagnostics")await page.locator(".cc-diagnostics-live").waitFor({state:"visible"});
    }
    // Identical screen and active-capture state, with a fixed settling interval.
    await page.waitForTimeout(1500);
    const measurement=await measure(cdp);
    checkpoints.push({cycle,phase:cycle===1?"warmup":"stress",measurement});
    console.log("CC_DIAGNOSTICS_CHECKPOINT "+JSON.stringify(checkpoints.at(-1)));
  }
  after=checkpoints.at(-1).measurement;
  await page.getByRole("button",{name:"Stop & review",exact:true}).click();
  await page.getByText("CAPTURE COMPLETE",{exact:true}).waitFor({state:"visible"});
  const downloadPromise=page.waitForEvent("download");
  await page.getByRole("button",{name:"Export JSON",exact:true}).click();
  const download=await downloadPromise;
  report=JSON.parse(await fs.readFile(await download.path(),"utf8"));
  assert.equal(report.schemaVersion,2);
  assert.equal(report.stopReason,"manual");
  assert.ok(report.requests>0,"Capture must contain resource entries");
  assert.equal(report.moduleResources.reduce((sum,row)=>sum+row.count,0),report.requests);
  const expected=["Technical Diagnostics",...Array.from({length:STRESS_CYCLES},()=>NAVIGATION_SEQUENCE.map(([,module])=>module)).flat()];
  let i=0;
  for(const transition of report.transitions)if(transition.module===expected[i])i++;
  assert.equal(i,expected.length,"Expected navigation transitions missing");
  assert.ok(report.samples.filter(s=>s.phase==="entry").length>=STRESS_CYCLES*NAVIGATION_SEQUENCE.length);
  assert.equal(report.droppedTransitions,0);
  assert.equal(report.droppedSamples,0);
  assert.equal(checkpoints.length,STRESS_CYCLES+1);
  assert.ok(!JSON.stringify(report).includes("fixture@example.invalid"));
  assert.equal(stats.blockedWrites,0,"Unexpected write attempts during passive fixture navigation");
  assert.equal(stats.pageErrors,0,"Unhandled page errors during fixture navigation");
  await editorFixture();
  assert.equal(editorResults.length,6,"All targeted editor checks must pass");
  assert.equal(networkResults.length,5,"All targeted network checks must pass");
}catch(error){
  // Never export raw errors or stack traces; fixed category and assertion name only.
  failure=error?.name==="AssertionError"?"fixture-assertion-failed":"fixture-runtime-failed";
  process.exitCode=1;
}finally{
  if(context)await context.close().catch(()=>{});
  if(browser)await browser.close().catch(()=>{});
  const trend=lifecycleTrend(checkpoints);
  const output={schemaVersion:2,mode:"isolated-browser-fixture",productionConnected:false,passed:failure===null,failure,editorResults,networkResults,stats,routeModules,before,after,checkpoints,trend,report,limitations:["Synthetic empty backend and visual placeholders; not production network timings or real business workflows.","CDP metrics compare post-GC checkpoints on the same module during capture. First navigation cycle is warmup; trend thresholds are heuristic, not proof of leak presence or absence. Collector accumulation contributes to memory.","Active editor scenarios use synthetic drafts, conversations and local Realtime frames; no service workers, real Realtime, publishing, messaging or order writes tested."]};
  const file=path.join(root,"diagnostics-fixture-report.json");
  await fs.writeFile(file,JSON.stringify(output,null,2));
  console.log("CC_DIAGNOSTICS_FIXTURE_RESULT "+JSON.stringify({passed:output.passed,failure,editorResults,networkResults,stats,routeModules,before,after,checkpoints,trend,requests:report?.requests??null,transitions:report?.transitions?.length??null}));
  console.log("Fixture report: "+file);
}
