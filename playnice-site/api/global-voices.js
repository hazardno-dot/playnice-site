// One Vercel entrypoint; feature handlers are ordinary server modules.
const profiles=require("../server/global-voices/profiles");
const vote=require("../server/global-voices/vote");
const suggest=require("../server/global-voices/suggest");
const connections=require("../server/global-voices/connections");
const analytics=require("../server/global-voices/analytics");
const articles=require("../server/global-voices/articles");
const {readLaunch,allows,closed}=require("../server/global-voices/launch");
const {sitemap}=require("../server/global-voices/sitemap");
const {seoDocument}=require("../server/global-voices/seo-document");
const handlers=Object.freeze({profiles,vote,suggest,connections,analytics,articles});
module.exports=async function handler(req,res){
 const action=req.query?.gvAction??"profiles";
 res.setHeader("X-Robots-Tag","noindex");
 if(action==="seo-document")return seoDocument(req,res,await readLaunch());
 if(action==="sitemap")return sitemap(req,res,await readLaunch());
 if(action==="navigation"){res.setHeader("Cache-Control","private, no-store, max-age=0");res.setHeader("X-Content-Type-Options","nosniff");if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}return res.status(200).json({enabled:allows(await readLaunch(),"profiles",{query:{}})===true});}
 if(typeof action!=="string"||!Object.prototype.hasOwnProperty.call(handlers,action)){
  res.setHeader("Cache-Control","no-store");return res.status(404).json({error:"Unknown Global Voices route"});
 }
 const state=await readLaunch();
 if(!allows(state,action,req))return closed(action,req,res);
 return handlers[action](req,res,state);
};
