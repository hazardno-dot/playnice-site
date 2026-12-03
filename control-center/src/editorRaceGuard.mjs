// A request can commit only while it owns the latest generation.
export function createRequestGate() {
  let generation=0;
  return {
    begin(){const revision=++generation;return ()=>revision===generation;},
    invalidate(){generation++;}
  };
}
// Preserve locally modified channels, adopt fresh server values for untouched channels.
export function mergeEditorRevision(previous, baseline, incoming) {
  const next={};
  for(const key of Object.keys(incoming||{})){
    const dirty=previous?.[key]?.caption!==undefined&&previous[key].caption!==baseline?.[key]?.caption;
    next[key]=dirty?previous[key]:incoming[key];
  }
  return next;
}
export function scopedRows(rows,id,field="thread_id"){
  return id?rows.filter(row=>row[field]===id):[];
}
