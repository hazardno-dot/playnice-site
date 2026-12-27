import { useCallback, useEffect, useRef, useState } from "react";

const ENDPOINT = "/api/global-voices-vote";
const empty = { status: "loading", totals: {} };
async function request(options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(ENDPOINT, { credentials:"same-origin", cache:"no-store", ...options, signal:controller.signal });
    const data = await response.json();
    if (!response.ok || data.status !== "ok") throw new Error(data.status || "unavailable");
    return data;
  } finally { clearTimeout(timer); }
}
export function useGlobalVoicesVotes(enabled) {
  const [snapshot,setSnapshot] = useState(empty);
  const [pending,setPending] = useState(null);
  const [error,setError] = useState("");
  const busy = useRef(false);
  const mounted = useRef(false);
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const seq = ++sequence.current;
    try {
      const data = await request();
      if (!Array.isArray(data.totals)) throw new Error("unavailable");
      const totals = Object.fromEntries(data.totals.filter(x => typeof x.creatorId === "string" && Number.isSafeInteger(x.votes) && x.votes >= 0).map(x => [x.creatorId, {votes:x.votes,active:x.active === true}]));
      if (mounted.current && sequence.current === seq) setSnapshot({status:"ready",totals});
    } catch {
      if (mounted.current && sequence.current === seq) setSnapshot({status:"unavailable",totals:{}});
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    if(enabled) refresh();
    else setSnapshot(empty);
    return () => {mounted.current=false;sequence.current++;};
  }, [enabled,refresh]);
  const toggle = useCallback(async (id,active) => {
    if(busy.current || !enabled) return;
    busy.current=true;setPending(id);setError("");sequence.current++;
    try {
      const result = await request({method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({creatorId:id,active})});
      if (!Number.isSafeInteger(result.votes) || result.votes < 0) throw new Error("unavailable");
      if(mounted.current) setSnapshot(prev=>({...prev,totals:{...prev.totals,[id]:{votes:result.votes,active:result.active===true}}}));
      if(mounted.current) await refresh();
    } catch(e) {
      if(mounted.current) {setError(e.message==="rate_limited"?"rate_limited":"unavailable");await refresh();}
    } finally {
      busy.current=false;
      if(mounted.current)setPending(null);
    }
  },[enabled,refresh]);
  return { ...snapshot, pending, error, toggle, refresh };
}
