export function channelCoverage(row,scan){
 const scanned=scan?.items?.length||0;
 const total=Number.isSafeInteger(row?.publicVideoCount)&&row.publicVideoCount>=0?row.publicVideoCount:null;
 const complete=scan?.complete===true;
 return {scanned,total,complete,remaining:total===null||complete?null:Math.max(0,total-scanned),percent:total===null||total===0?null:Math.min(100,Math.round(scanned/total*100))};
}
