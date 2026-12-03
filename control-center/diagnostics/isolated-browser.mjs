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
}catch(error){
  // Never export raw errors or stack traces; fixed category and assertion name only.
  failure=error?.name==="AssertionError"?"fixture-assertion-failed":"fixture-runtime-failed";
  process.exitCode=1;
}finally{
  if(context)await context.close().catch(()=>{});
  if(browser)await browser.close().catch(()=>{});
  const trend=lifecycleTrend(checkpoints);
  const output={schemaVersion:2,mode:"isolated-browser-fixture",productionConnected:false,passed:failure===null,failure,stats,routeModules,before,after,checkpoints,trend,report,limitations:["Synthetic empty backend and visual placeholders; not production network timings or real business workflows.","CDP metrics compare post-GC checkpoints on the same module during capture. First navigation cycle is warmup; trend thresholds are heuristic, not proof of leak presence or absence. Collector accumulation contributes to memory.","No service workers, real Realtime messages, active drafts, publishing, messaging or order writes tested."]};
  const file=path.join(root,"diagnostics-fixture-report.json");
  await fs.writeFile(file,JSON.stringify(output,null,2));
  console.log("CC_DIAGNOSTICS_FIXTURE_RESULT "+JSON.stringify({passed:output.passed,failure,stats,routeModules,before,after,checkpoints,trend,requests:report?.requests??null,transitions:report?.transitions?.length??null}));
  console.log("Fixture report: "+file);
}
