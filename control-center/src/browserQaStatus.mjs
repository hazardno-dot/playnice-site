const DAY=86400000;
export function classifyQa(daily,full,now=Date.now(),error=false){
  const records=[daily,full].filter(Boolean);
  const stale=(row,days)=>!row||!Number.isFinite(Date.parse(row.checked_at))||now-Date.parse(row.checked_at)>days*DAY;
  const dailyStale=stale(daily,2),fullStale=stale(full,17);
  const critical=records.some(r=>r.overall==="critical");
  const review=records.some(r=>r.overall!=="healthy"&&!(r.overall==="warning"&&r.failed_checks===0&&Array.isArray(r.findings)&&r.findings.length>0&&r.findings.every(f=>typeof f==="object"&&f?.severity==="minor")&&r.warning_checks===r.findings.length&&Array.isArray(r.not_tested)&&!r.not_tested.length));
  const notes=records.some(r=>r.overall==="warning"||r.findings?.some(f=>f?.severity==="minor")||r.not_tested?.length);
  const failed=records.some(r=>Number(r.failed_checks)>0);
  const warning=records.some(r=>Number(r.warning_checks)>0&&r.overall==="healthy");
  let state="healthy",label="HEALTHY";
  if(critical){state="critical";label="CRITICAL";}
  else if(error||dailyStale||fullStale||review||failed||warning){state="warning";label="REVIEW REQUIRED";}
  else if(notes){state="notes";label="HEALTHY · NOTES";}
  return {state,label,dailyStale,fullStale};
}
