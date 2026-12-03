// Passive, bounded, local-only diagnostics. No fetch hooks, request bodies, URLs or error text.
export const MODULES = Object.freeze(["Overview","Products","Hero","Announcement","Journal","Notes","Exhibition","Orders","Social","Inbox","Commerce","Inventory","Conversion","Scent Requests","Journal Feedback","Site Health","Workflow","Technical Diagnostics"]);
const TABLES = new Set(["product_drafts","hero_drafts","journal_drafts","note_drafts","hero_slides","site_health_history","browser_qa_history","social_events","social_audit_log","social_inbox_threads","social_inbox_messages","social_inbox_drafts","admin_users","publish_history","draft_audit_log"]);
const APIS = new Set(["orders","site-health","reconcile-note-drafts","sync-journal-publish-status","social-reconcile-published","social-inbox-sync","attach-product-media-to-apply","sync-publish-status"]);
const RPCS = new Set(["get_control_center_inventory_stock","get_control_center_order_analytics","get_control_center_community_intake","get_control_center_purchase_caps_v1"]);
export const safeModule = value => MODULES.includes(value) ? value : "Other";
const number = value => Number.isFinite(value) && value >= 0 ? Math.round(value*100)/100 : null;
export function resourceCategory(raw, initiator, origin) {
  try {
    const u = new URL(raw, origin);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "other";
    const p = u.pathname;
    if (u.origin === origin && p.startsWith("/api/")) {
      const key = p.slice(5);
      return APIS.has(key) ? "api:"+key : "api:other";
    }
    if (u.hostname.endsWith(".supabase.co")) {
      if (p.startsWith("/rest/v1/rpc/")) { const k=p.slice(13); return RPCS.has(k) ? "rpc:"+k : "rpc:other"; }
      if (p.startsWith("/rest/v1/")) { const k=p.slice(9); return TABLES.has(k) ? "db:"+k : "db:other"; }
      if (p.startsWith("/auth/v1/")) return "auth";
      return "supabase:other";
    }
    if (["img","image"].includes(initiator) || /\.(png|webp|jpe?g|gif|svg|avif)$/i.test(p)) return "image";
    if (initiator==="fetch" || initiator==="xmlhttprequest") return "other:request";
    return "other:resource";
  } catch { return "other"; }
}
export function createCollector({now=()=>performance.now(), origin, maxSamples=180, maxEvents=500}={}) {
  const start=now(), groups=new Map(), samples=[], transitions=[], errors={script:0,resource:0,rejection:0};
  let current="Other", requests=0, mutations=0, droppedSamples=0, droppedTransitions=0, statusUnavailable=0;
  let end=null, reason=null;
  const elapsed=()=>Math.max(0,Math.round((end??now())-start));
  function module(value) {
    if(end!==null)return;
    const next=safeModule(value);
    if(next===current && transitions.length)return;
    current=next;
    if(transitions.length<maxEvents)transitions.push({atMs:elapsed(),module:next});else droppedTransitions++;
  }
  function resource(e) {
    if(end!==null || e.entryType!=="resource" || e.startTime<start)return;
    const category=resourceCategory(e.name,e.initiatorType,origin);
    const key=category;
    const g=groups.get(key)||{category,count:0,failed:0,statusUnavailable:0,durationTotalMs:0,maxDurationMs:0,reportedTransferBytes:0,zeroOrUnavailableTransfer:0};
    const duration=number(e.duration)??0, bytes=number(e.transferSize), status=number(e.responseStatus);
    requests++;g.count++;g.durationTotalMs+=duration;g.maxDurationMs=Math.max(g.maxDurationMs,duration);
    if(status===null||status===0){statusUnavailable++;g.statusUnavailable++;}else if(status>=400)g.failed++;
    if(bytes===null||bytes===0)g.zeroOrUnavailableTransfer++;else g.reportedTransferBytes+=bytes;
    groups.set(key,g);
  }
  function sample({elements,heapBytes,channels,added=0,removed=0}={}) {
    if(end!==null)return;
    const data={atMs:elapsed(),module:current,elements:number(elements),heapBytes:number(heapBytes),channels:number(channels),addedNodes:number(added),removedNodes:number(removed)};
    if(samples.length<maxSamples)samples.push(data);else droppedSamples++;
  }
  return {module,resource,sample,mutation:(count)=>{if(end===null)mutations+=number(count)??0;},error:(kind)=>{if(end===null&&Object.hasOwn(errors,kind))errors[kind]++;},stop:(why="manual")=>{if(end===null){end=now();reason=why==="timeout"?"timeout":"manual";}},report:()=>({schemaVersion:1,mode:"passive-local",durationMs:elapsed(),stopReason:reason,requests,statusUnavailable,errors:{...errors},mutationRecords:mutations,resources:[...groups.values()].map(g=>({...g,durationTotalMs:Math.round(g.durationTotalMs),meanDurationMs:Math.round(g.durationTotalMs/g.count)})),samples:samples.map(s=>({...s})),transitions:transitions.map(t=>({...t})),droppedSamples,droppedTransitions,limitations:["Resource Timing entries started before capture are excluded; responseStatus and transferSize can be unavailable.","No request method, bodies, headers, URLs, error messages or stack traces recorded.","DOM elements count connected document elements only, not detached nodes or DevTools DOM Nodes.","Heap and channel counts are optional snapshots; CPU, GC, timer and listener counts require external profiling.","Passive capture does not prevent existing application operations or inspect WebSocket frames."]})};
}
