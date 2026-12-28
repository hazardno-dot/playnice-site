// Stable external identity: channel IDs are case-sensitive, unlike creator slugs.
import {CHANNELS} from "./review-discovery-channels.mjs";
export const validChannelId=id=>typeof id==="string"&&/^UC[A-Za-z0-9_-]{22}$/.test(id);
export function externalCreatorId(channelId){
 if(!validChannelId(channelId))throw new RangeError("Invalid YouTube channel ID");
 // Hex preserves case and punctuation without collisions in the slug namespace.
 return "external-"+Array.from(channelId,c=>c.charCodeAt(0).toString(16).padStart(2,"0")).join("");
}
export function classifyChannel(channelId,resolved=[],registered=[]){
 if(!validChannelId(channelId))throw new RangeError("Invalid YouTube channel ID");
 const curated=CHANNELS.find(c=>c.id===channelId)||resolved.find(c=>c.channelId===channelId&&c.status==="resolved"&&CHANNELS.some(x=>x.creatorId===c.creatorId));
 if(curated)return {kind:"curated",creatorId:curated.creatorId};
 const external=registered.find(c=>c.youtube_channel_id===channelId);
 if(external)return {kind:"external",creatorId:external.id};
 // Do not register a second identity while curated handle resolution is incomplete.
 if(!CHANNELS.every(c=>c.id||resolved.some(r=>r.creatorId===c.creatorId&&r.status==="resolved"&&validChannelId(r.channelId))))return {kind:"unclassified",creatorId:null};
 return {kind:"new",creatorId:externalCreatorId(channelId)};
}
export function externalCreatorProposal(video,resolved,registered){
 const identity=classifyChannel(video?.channelId,resolved,registered);
 if(identity.kind!=="new")throw new Error("Channel is not eligible for new registration.");
 const name=typeof video.channelTitle==="string"?video.channelTitle.trim():"";
 if(!name||name.length>180||/[\x00-\x1f\x7f]/.test(name))throw new RangeError("Invalid channel title");
 return {id:identity.creatorId,name,youtube_channel_id:video.channelId,creator_type:"external",editorial_status:"draft",relationship_status:"not_contacted",editorial_payload:{initials:name.split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join("").toUpperCase(),channels:[{label:"YouTube",url:"https://www.youtube.com/channel/"+video.channelId}]}};
}
