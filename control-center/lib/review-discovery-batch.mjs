// Bounded foreground scan; resume from each creator's last successful cursor.
export async function scanBatch({ids,depth,initial={},fetchPage,shouldStop=()=>false,onPage=()=>{}}){
 if(![0,1,3,5].includes(depth)||!Array.isArray(ids)||ids.length>9||new Set(ids).size!==ids.length)throw Error("Invalid scan scope.");
 const state={...initial},errors=[];const cap=depth===0?100:ids.length*depth;const progress={pages:0,maxPages:cap,current:null,stopped:false,limitReached:false};
 for(let round=0;round<(depth===0?100:depth);round++){
  if(ids.every(id=>state[id]?.complete||errors.some(e=>e.startsWith(id+":"))))break;
  for(const id of ids){
   if(shouldStop()){progress.stopped=true;return {state,progress,errors};}
   if(progress.pages>=cap){progress.limitReached=true;return {state,progress,errors};}
   if(state[id]?.complete||errors.some(e=>e.startsWith(id+":")))continue;
   const old=state[id],cursor=old?.nextPageToken||null;progress.current=id;progress.pages++;
   try{
    const j=await fetchPage(id,cursor);
    if(!j.channel||j.channel.creatorId!==id||!Array.isArray(j.items))throw Error("Invalid channel page.");
    if(old&&old.channel.channelId!==j.channel.channelId)throw Error("Channel identity changed; refresh registry.");
    if(j.nextPageToken&&j.nextPageToken===cursor)throw Error("Repeated cursor.");
    state[id]={channel:j.channel,items:[...new Map([...(old?.items||[]),...j.items].map(v=>[v.id,v])).values()],nextPageToken:j.nextPageToken||null,complete:!j.nextPageToken};
   }catch(e){errors.push(id+": "+(e.message||"Scan failed."));}
   onPage(state,{...progress});
  }
 }
 progress.limitReached=depth===0&&progress.pages>=cap&&ids.some(id=>!state[id]?.complete);progress.stopped=shouldStop();return {state,progress,errors};
}
