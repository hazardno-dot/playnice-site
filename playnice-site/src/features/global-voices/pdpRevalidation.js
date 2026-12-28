// Preserve only previously confirmed visuals for the same PDP while revalidating.
// The caller disables outbound links and analytics until the new response arrives.
export function pendingPdpVisual(snapshot,placement,slug,revision){
 if(placement!=="pdp"||revision===0||snapshot.state!=="ready"||!snapshot.key||!snapshot.rows.length)return null;
 try{
  const [oldPlacement,oldSlug,oldRevision]=JSON.parse(snapshot.key);
  if(oldPlacement!==placement||oldSlug!==slug||oldRevision>=revision)return null;
  return {...snapshot,rows:snapshot.rows.map(({url,...row})=>row),previewSeed:true};
 }catch{return null;}
}
