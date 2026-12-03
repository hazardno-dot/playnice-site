const validSha = value => /^[a-f0-9]{40}$/.test(value || "");
export async function planRefreshMediaEntries({paths,stage,baseSha,resolveStage,readFile}){
  if(!paths.length)return [];
  const stageSha=await resolveStage(stage.branch);
  if(!validSha(stageSha)||!validSha(baseSha)||!validSha(stage.baseSha))throw Error("Media staging revision unavailable.");
  const entries=[];
  for(const path of paths){
    const staged=await readFile(path,stageSha);
    if(staged?.type!=="file"||!validSha(staged.sha))throw Error("Missing staged media: "+path);
    const current=await readFile(path,baseSha);
    const baseline=await readFile(path,stage.baseSha);
    if(current?.sha!==baseline?.sha&&current?.sha!==staged.sha)throw Error("LIVE DRIFT: media changed since staging: "+path);
    if(current?.sha!==staged.sha)entries.push({path,mode:"100644",type:"blob",sha:staged.sha});
  }
  return entries;
}
