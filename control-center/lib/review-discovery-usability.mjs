// Display actual video duration; duration alone does not establish YouTube Shorts format.
export function durationSeconds(value){
 const m=/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value||"");
 if(!m||!m.slice(1).some(Boolean))return null;
 const seconds=Number(m[1]||0)*3600+Number(m[2]||0)*60+Number(m[3]||0);
 return Number.isSafeInteger(seconds)&&seconds>0?seconds:null;
}
export function formatDuration(value){
 const n=durationSeconds(value);if(n===null)return "Duration unavailable";
 const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;
 return (h?h+":"+String(m).padStart(2,"0"):String(m))+":"+String(s).padStart(2,"0");
}
// Bound non-fetch promises too; use a real AbortSignal for supported network calls.
export async function withDeadline(task,ms,label="Request"){
 const controller=new AbortController();let timer;
 try{return await Promise.race([Promise.resolve().then(()=>task(controller.signal)),new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error(label+" timed out. Retry."));},ms);})]);}
 finally{clearTimeout(timer);}
}
