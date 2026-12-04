// Bounded single-flight polling. A stopped generation cannot deliver results.
export function createSerialPoll({read,accept,isCurrent=()=>true,delay=250,timeout=6000,maxAttempts=24,onStop=()=>{}}){
  const controller=new AbortController();
  let timer=null,deadline=null,attempts=0,stopped=false;
  function stop(){
    if(stopped)return;
    stopped=true;
    clearTimeout(timer);clearTimeout(deadline);
    controller.abort();onStop();
  }
  function deliver(value){
    if(stopped)return false;
    if(!isCurrent()){stop();return false;}
    if(accept(value)){stop();return true;}
    return false;
  }
  async function tick(){
    if(stopped||!isCurrent()){stop();return;}
    attempts++;
    try{deliver(await read(controller.signal));}catch{}
    if(stopped)return;
    if(attempts>=maxAttempts||!isCurrent()){stop();return;}
    timer=setTimeout(tick,delay);
  }
  deadline=setTimeout(stop,timeout);
  timer=setTimeout(tick,delay);
  return {stop,deliver};
}
