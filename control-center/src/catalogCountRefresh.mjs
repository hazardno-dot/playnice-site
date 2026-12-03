// DOM updates never initiate a database read. Coalesce external invalidations.
export function createCatalogCountRefresh({read,render,isVisible,delay=250,schedule=setTimeout,cancel=clearTimeout}){
 let disposed=false,inFlight=false,dirty=true,timer=null,value=null;
 function paint(){if(!disposed&&value!==null&&isVisible())render(value);}
 function queue(){if(disposed||!dirty||inFlight||timer!==null||!isVisible())return;timer=schedule(()=>{timer=null;void refresh();},delay);}
 async function refresh(){if(disposed||inFlight||!dirty||!isVisible())return;dirty=false;inFlight=true;
  try{const next=await read();if(!disposed&&next!==null){value=next;paint();}}catch{/* keep last successful count */}
  finally{inFlight=false;queue();}
 }
 return {mount(){paint();queue();},invalidate(){dirty=true;queue();},domChanged(){paint();},dispose(){disposed=true;if(timer!==null)cancel(timer);timer=null;}};
}
