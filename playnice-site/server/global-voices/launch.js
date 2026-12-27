// No cached launch state: a missing row, invalid response or failed read closes access.
const base=(process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co").replace(/\/$/,"");
const key=process.env.SUPABASE_ANON_KEY||"sb_publishable_XzvxcEV7Cye44oF4bRWxtQ_VUq9gcNN";
const fields=["master_enabled","directory_enabled","portraits_enabled","voting_enabled","suggestions_enabled","pdp_enabled","analytics_enabled","guest_enabled"];
async function readLaunch(){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),1800);
 try{
  const headers={apikey:key};if(!key.startsWith("sb_publishable_"))headers.Authorization="Bearer "+key;
  const r=await fetch(base+"/rest/v1/gv_launch_control?singleton=eq.true&select="+fields.join(","),{headers,signal:ctrl.signal,cache:"no-store"});
  if(!r.ok)return null;const rows=await r.json();
  if(!Array.isArray(rows)||rows.length!==1||!fields.every(f=>typeof rows[0][f]==="boolean"))return null;
  return rows[0];
 }catch{return null;}finally{clearTimeout(timer);}
}
function allows(s,action,req){
 if(!s?.master_enabled)return false;
 switch(action){
 case "profiles":return req.query?.creator!==undefined?s.portraits_enabled:s.directory_enabled;
 case "vote":return s.voting_enabled&&s.portraits_enabled;
 case "suggest":return s.suggestions_enabled&&s.directory_enabled;
 case "connections":return s.portraits_enabled&&(req.query?.product===undefined||s.pdp_enabled);
 case "analytics":return s.analytics_enabled&&s.portraits_enabled&&(req.method==="GET"?(s.directory_enabled||s.pdp_enabled||s.portraits_enabled):req.body?.placement==="pdp"?s.pdp_enabled:req.body?.placement==="portrait");
 case "articles":return s.guest_enabled&&s.portraits_enabled;
 default:return false;
 }
}
function closed(action,req,res){
 res.setHeader("Cache-Control","private, no-store, max-age=0");res.setHeader("X-Content-Type-Options","nosniff");
 if(req.method==="GET"){
  if(action==="profiles")return res.status(200).json({creators:[],enabled:false,portraitsEnabled:false});
  if(action==="connections")return res.status(200).json({placement:req.query?.product!==undefined?"pdp":"portrait",connections:[],truncated:false});
  if(action==="articles")return res.status(200).json({articles:[],enabled:false,truncated:false});
  if(action==="analytics")return res.status(200).json({enabled:false});
 }
 return res.status(503).json({status:"unavailable"});
}
module.exports={readLaunch,allows,closed};
