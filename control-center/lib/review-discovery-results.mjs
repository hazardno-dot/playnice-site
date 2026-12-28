export const PAGE_SIZE=25;
export const candidateKey=v=>v.creatorId+":"+v.id;
export function resultPage(rows,excluded,page,key=candidateKey){
 const visible=rows.filter(v=>!excluded.has(key(v)));
 const pages=Math.max(1,Math.ceil(visible.length/PAGE_SIZE));
 const current=Math.max(1,Math.min(page,pages));
 return {items:visible.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE),count:visible.length,pages,current};
}
// Yield between chunks so matching never monopolizes the browser main thread.
export async function matchInChunks(rows,match,active=()=>true,yieldTask=()=>new Promise(resolve=>setTimeout(resolve,0))){
 const output=[];
 for(let i=0;i<rows.length;i+=10){
  if(!active())return null;
  for(const row of rows.slice(i,i+10))output.push(match(row));
  await yieldTask();
 }
 return active()?output:null;
}
