// Bounded foreground scan; resume from each creator's last successful cursor.
export async function scanBatch({ids,depth,initial={},fetchPage,shouldStop=()=>false,onPage=()=>{}}){
 if(![0,1,3,5].includes(depth)||!Array.isArray(ids)||ids.length>9||new Set(ids).size!==ids.length)throw Error("Invalid scan scope.");
 const state={...initial},errors=[];const cap=depth===0?100:ids.length*depth;const progress={pages:0,maxPages:cap,current:null,stopped:false,limitReached:false,archiveComplete:false,failed:false};
 const finish=()=>{progress.archiveComplete=ids.length>0&&ids.every(id=>state[id]?.complete);progress.failed=errors.length>0;progress.limitReached=!progress.archiveComplete&&depth===0&&progress.pages>=cap;return {state,progress,errors};};
 for(let round=0;round<(depth===0?100:depth);round++){
  if(ids.every(id=>state[id]?.complete||errors.some(e=>e.startsWith(id+":"))))break;
  for(const id of ids){
   if(shouldStop()){progress.stopped=true;return finish();}
   if(progress.pages>=cap)return finish();
   if(state[id]?.complete||errors.some(e=>e.startsWith(id+":")))continue;
   const old=state[id],cursor=old?.nextPageToken||null;progress.current=id;progress.pages++;
   try{
    const j=await fetchPage(id,cursor);
    if(!j.channel||j.channel.creatorId!==id||!Array.isArray(j.items))throw Error("Invalid channel page.");
    if(old&&old.channel.channelId!==j.channel.channelId)throw Error("Channel identity changed; refresh registry.");
    if(j.nextPageToken&&j.nextPageToken===cursor)throw Error("Repeated cursor.");
    state[id]={channel:j.channel,items:[...new Map([...(old?.items||[]),...j.items].map(v=>[v.id,v])).values()],nextPageToken:j.nextPageToken||null,complete:!j.nextPageToken,oldestFetchedAt:old?.oldestFetchedAt||Date.now()};
   }catch(e){errors.push(id+": "+(e.message||"Scan failed."));}
   onPage(state,{...progress});
  }
 }
 progress.stopped=shouldStop();return finish();
}
