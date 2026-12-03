// Pure analysis of comparable post-GC checkpoints. Heuristics, not proof of a leak.
export const STRESS_CYCLES=5;
export const NAVIGATION_SEQUENCE=Object.freeze([["Overview","Overview"],["Manage","Products"],["Manage","Hero"],["Manage","Journal"],["Manage","Products"],["Overview","Overview"],["System","Technical Diagnostics"]].map(Object.freeze));
const specs=[
  {name:"nodes",read:s=>s.dom.nodes,min:20,relative:0.05,noise:3},
  {name:"documents",read:s=>s.dom.documents,min:1,relative:0,noise:0},
  {name:"jsEventListeners",read:s=>s.dom.jsEventListeners,min:20,relative:0.05,noise:3},
  {name:"heapUsedBytes",read:s=>s.heap.usedBytes,min:262144,relative:0.05,noise:32768}
];
export function lifecycleTrend(checkpoints){
  const baseline=checkpoints.find(x=>x.cycle===1);
  const tail=checkpoints.filter(x=>x.cycle>1);
  if(!baseline || tail.length<3 || checkpoints.length!==STRESS_CYCLES+1 || checkpoints.some((x,i)=>x.cycle!==i))return {status:"insufficient-samples",metrics:[]};
  const metrics=specs.map(spec=>{
    const values=[baseline,...tail].map(x=>spec.read(x.measurement));
    if(values.some(x=>!Number.isFinite(x)||x<0))return {metric:spec.name,status:"unavailable"};
    const first=values[0],last=values.at(-1),delta=last-first;
    const threshold=Math.max(spec.min,Math.ceil(first*spec.relative));
    const steps=values.slice(1).map((v,i)=>v-values[i]);
    const upwardSteps=steps.filter(d=>d>spec.noise).length;
    const downwardSteps=steps.filter(d=>d< -spec.noise).length;
    const sustained=delta>=threshold && upwardSteps>=Math.ceil(steps.length*0.75) && downwardSteps===0;
    return {metric:spec.name,status:sustained?"review":delta>=threshold?"inconclusive":"no-sustained-growth-detected",values,baseline:first,final:last,delta,threshold,noise:spec.noise,upwardSteps,downwardSteps};
  });
  return {status:metrics.some(m=>m.status==="review")?"review":metrics.some(m=>m.status==="inconclusive"||m.status==="unavailable")?"inconclusive":"no-sustained-growth-detected",warmupExcluded:true,metrics};
}
