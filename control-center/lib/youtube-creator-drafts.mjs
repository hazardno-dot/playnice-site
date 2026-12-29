// Stable YouTube identity: channel IDs are case-sensitive, unlike creator slugs.
import {CHANNELS} from "./review-discovery-channels.mjs";
import {NEW_CAPABILITIES} from "./creator-workflow.mjs";
export const validChannelId=id=>typeof id==="string"&&/^UC[A-Za-z0-9_-]{22}$/.test(id);
export function youtubeCreatorId(channelId){
 if(!validChannelId(channelId))throw new RangeError("Invalid YouTube channel ID");
 // Hex preserves case and punctuation without collisions in the slug namespace.
 return "youtube-"+Array.from(channelId,c=>c.charCodeAt(0).toString(16).padStart(2,"0")).join("");
}
export function classifyChannel(channelId,resolved=[],registered=[]){
 if(!validChannelId(channelId))throw new RangeError("Invalid YouTube channel ID");
 const curated=CHANNELS.find(c=>c.id===channelId)||resolved.find(c=>c.channelId===channelId&&c.status==="resolved"&&CHANNELS.some(x=>x.creatorId===c.creatorId));
 if(curated)return {kind:"curated",creatorId:curated.creatorId};
 const external=registered.find(c=>c.id===youtubeCreatorId(channelId)||(c.editorial_payload?.channels||c.channels||[]).some(x=>x?.url==="https://www.youtube.com/channel/"+channelId));
 if(external)return {kind:"registered",creatorId:external.id};
 // Do not register a second identity while curated handle resolution is incomplete.
 if(!CHANNELS.every(c=>c.id||resolved.some(r=>r.creatorId===c.creatorId&&r.status==="resolved"&&validChannelId(r.channelId))))return {kind:"unclassified",creatorId:null};
 return {kind:"new",creatorId:youtubeCreatorId(channelId)};
}
export function youtubeCreatorProposal(video,resolved,registered){
 const identity=classifyChannel(video?.channelId,resolved,registered);
 if(identity.kind!=="new")throw new Error("Channel is not eligible for new registration.");
 const name=typeof video.channelTitle==="string"?video.channelTitle.trim():"";
 if(!name||name.length>180||/[\x00-\x1f\x7f]/.test(name))throw new RangeError("Invalid channel title");
 return {id:identity.creatorId,name,editorial_status:"draft",relationship_status:"not_contacted",editorial_payload:{workflowCapabilities:{...NEW_CAPABILITIES},initials:name.split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join("").toUpperCase(),channels:[{label:"YouTube",url:"https://www.youtube.com/channel/"+video.channelId}]}};
}

 // Global search transfers the exact selected product and video, never publishes.
export function globalCandidateProposal(video,product,products,resolved,registered){
 const identity=classifyChannel(video?.channelId,resolved,registered);
 if(identity.kind==="unclassified")throw Error("Resolve curated channel identities before preparing a draft.");
 const selected=products.find(p=>p.slug===product&&p.active!==false&&p.enabled!==false&&p.hidden!==true);
 if(!selected)throw Error("Select an active fragrance from the catalog.");
 if(typeof video.id!=="string"||!/^[A-Za-z0-9_-]{11}$/.test(video.id)||typeof video.title!=="string"||!video.title.trim()||video.title.trim().length>180)throw Error("Invalid video metadata.");
 const registration=identity.kind==="new"?youtubeCreatorProposal(video,resolved,registered):null;
 return {creatorId:identity.creatorId,registration,draft:{product_slug:selected.slug,title:video.title.trim(),source_url:"https://www.youtube.com/watch?v="+video.id,platform:"youtube",content_type:"mention",content_language:"en",status:"draft",show_portrait:true,show_pdp:false,placement_type:"editorial",editorial_priority:50,verified_at:null}};
}
