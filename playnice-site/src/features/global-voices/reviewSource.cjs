// Shared URL shape validation. This does not verify ownership, availability or content.
function originalSource(value,platform){
 try{
  if(typeof value!=="string"||value.length>700)return "";
  const u=new URL(value);
  if(u.protocol!=="https:"||u.username||u.password||u.port||!u.hostname.includes("."))return "";
  const host=u.hostname.toLowerCase(),p=u.pathname;
  const video=/^[A-Za-z0-9_-]{11}$/;
  if(platform==="youtube"){
   const full=["youtube.com","www.youtube.com","m.youtube.com"].includes(host);
   if(host==="youtu.be"&&video.test(p.slice(1)))return u.href;
   if(full&&((p==="/watch"&&video.test(u.searchParams.get("v")||""))||(/^\/(shorts|live)\/[A-Za-z0-9_-]{11}\/?$/.test(p))))return u.href;
   return "";
  }
  if(platform==="instagram")return ["instagram.com","www.instagram.com"].includes(host)&&/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(p)?u.href:"";
  if(platform==="tiktok")return ["tiktok.com","www.tiktok.com"].includes(host)&&/^\/@[A-Za-z0-9_.]+\/video\/\d+\/?$/.test(p)?u.href:"";
  return ["website","other"].includes(platform)?u.href:"";
 }catch{return "";}
}
module.exports={originalSource};
