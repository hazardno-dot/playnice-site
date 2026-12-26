// One Vercel entrypoint; feature handlers are ordinary server modules.
const profiles=require("../server/global-voices/profiles");
const vote=require("../server/global-voices/vote");
const suggest=require("../server/global-voices/suggest");
const connections=require("../server/global-voices/connections");
const analytics=require("../server/global-voices/analytics");
const articles=require("../server/global-voices/articles");
const handlers=Object.freeze({profiles,vote,suggest,connections,analytics,articles});
module.exports=async function handler(req,res){
 const action=req.query?.gvAction??"profiles";
 if(typeof action!=="string"||!Object.prototype.hasOwnProperty.call(handlers,action)){
  res.setHeader("Cache-Control","no-store");return res.status(404).json({error:"Unknown Global Voices route"});
 }
 return handlers[action](req,res);
};
