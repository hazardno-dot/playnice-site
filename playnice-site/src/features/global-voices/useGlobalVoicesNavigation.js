import { useEffect, useState } from "react";

export const navigationEnabled = data => data?.enabled === true;

export function useGlobalVoicesNavigation() {
  const [enabled,setEnabled] = useState(false);
  useEffect(()=>{
    let active=true, controller, timer;
    const refresh=async()=>{
      controller?.abort();
      clearTimeout(timer);
      const request=new AbortController();
      controller=request;
      timer=setTimeout(()=>request.abort(),3000);
      setEnabled(false);
      try {
        const response=await fetch("/api/global-voices?gvAction=navigation",{cache:"no-store",signal:request.signal});
        if(!response.ok)throw Error("Unavailable");
        const data=await response.json();
        if(active&&controller===request&&!request.signal.aborted)setEnabled(navigationEnabled(data));
      }catch{
        if(active&&controller===request)setEnabled(false);
      }finally{if(controller===request)clearTimeout(timer);}
    };
    refresh();
    window.addEventListener("focus",refresh);
    return()=>{active=false;controller?.abort();clearTimeout(timer);window.removeEventListener("focus",refresh);};
  },[]);
  return enabled;
}
