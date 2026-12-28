// The discovery transfer is an unsaved proposal, never a verified connection.
export function candidateDraft(video,match,creators,products){
 if(!video||!match||!creators.some(c=>c.id===video.creatorId)||!products.some(p=>p.slug===match.slug&&p.active!==false&&p.enabled!==false&&p.hidden!==true))throw Error("Candidate no longer matches the creator or catalog.");
 if(!Array.isArray(video.matches)||!video.matches.some(m=>m.slug===match.slug))throw Error("Candidate evidence missing.");
 if(typeof video.id!=="string"||!/^[A-Za-z0-9_-]{11}$/.test(video.id)||typeof video.title!=="string"||!video.title.trim()||video.title.trim().length>180)throw Error("Invalid video metadata.");
 return {creatorId:video.creatorId,draft:{product_slug:match.slug,title:video.title.trim(),source_url:"https://www.youtube.com/watch?v="+video.id,platform:"youtube",content_type:"mention",content_language:"en",status:"draft",show_portrait:true,show_pdp:false,placement_type:"editorial",editorial_priority:50,verified_at:null}};
}
