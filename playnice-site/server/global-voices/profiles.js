const {indexingAllowed}=require("./indexing");
const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://fsujznyfdrstinqexxgs.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  "sb_publishable_XzvxcEV7Cye44oF4bRWxtQ_VUq9gcNN";

const safeUrl = value => { try { return new URL(value).protocol === "https:" ? value : ""; } catch { return ""; } };
const text = value => typeof value === "string" ? value : "";
const bilingual = value => ({en:text(value?.en),sr:text(value?.sr)});
const links = value => Array.isArray(value) ? value.filter(item=>safeUrl(item?.url)).map(item=>({label:text(item.label),url:safeUrl(item.url)})) : [];
module.exports = async function handler(req,res,state) {
  res.setHeader("Cache-Control","no-store, max-age=0");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
  const creator=req.query?.creator;
  if(creator!==undefined&&(typeof creator!=="string"||creator.length>100||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(creator)))return res.status(400).json({error:"Invalid creator"});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),4000);
  try {
    const response=await fetch(SUPABASE_URL+"/rest/v1/gv_public_profiles?select=id,name,profile&order=name.asc"+(creator?"&id=eq."+encodeURIComponent(creator):""),{headers:{apikey:SUPABASE_ANON_KEY},signal:controller.signal});
    if(!response.ok)throw new Error("Unavailable");
    const rows=await response.json();
    if(!Array.isArray(rows))throw new Error("Invalid response");
    const creators=rows.filter(row=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.id||"")&&row.name&&row.profile).map(row=>({id:row.id,name:text(row.name),initials:text(row.profile.initials),focus:bilingual(row.profile.focus),editorialTitle:bilingual(row.profile.editorialTitle),openingThought:bilingual(row.profile.openingThought),bio:bilingual(row.profile.bio),url:safeUrl(row.profile.url),channels:links(row.profile.channels),sources:links(row.profile.sources)}));
    return res.status(200).json({creators,enabled:true,portraitsEnabled:state?.portraits_enabled===true,indexingEnabled:indexingAllowed(state)&&(!creator||creators.some(c=>c.id===creator))});
  }catch{return res.status(503).json({error:"Global Voices unavailable"});}
  finally{clearTimeout(timer);}
};
