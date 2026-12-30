import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { createRefreshQueue } from "./refreshQueue.mjs";

export default function OverviewNewOrders({ onOpen }) {
  const [snapshot, setSnapshot] = useState({ count: null, previewCount: undefined, stale: false });
  useEffect(() => {
    const controller = new AbortController();
    const queue = createRefreshQueue(async (_keys, alive) => {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data?.session?.access_token) throw new Error("Admin session required");
      const response = await fetch("/api/orders?view=new_order_count", {
        headers: { Authorization: "Bearer " + data.session.access_token },
        cache: "no-store", signal: controller.signal
      });
      if (!response.ok) throw new Error("Order count unavailable");
      const payload = await response.json();
      if (payload.ok !== true || !Number.isSafeInteger(payload.count) || payload.count < 0) throw new Error("Invalid order count");
      const previewCount = payload.preview_test_count;
      if (previewCount !== undefined && previewCount !== null && (!Number.isSafeInteger(previewCount) || previewCount < 0)) throw new Error("Invalid preview order count");
      if (alive()) setSnapshot({ count: payload.count, previewCount, stale: false });
    }, () => setSnapshot(previous => ({ ...previous, stale: true })));
    const refresh = () => queue.request("new-orders");
    const refreshVisible = () => { if (!document.hidden) refresh(); };
    refresh();
    const timer = window.setInterval(refreshVisible, 30000);
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    return () => {
      queue.dispose();
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
    };
  }, []);

  const { count, previewCount, stale } = snapshot;
  return <div className="cc-overview-orders-signal" aria-live="polite">
    {count > 0 ? <button type="button" className="cc-overview-orders-button" onClick={onOpen}
      title={stale ? "Last known count — refresh unavailable" : "Open Orders"}
      aria-label={count + " new orders" + (stale ? ", last known count" : "") + ". Open Orders"}>
      <span className="cc-overview-orders-new">NEW</span>
      <strong>{count}</strong><span>{count === 1 ? "ORDER" : "ORDERS"}{stale ? " · STALE" : ""}</span>
    </button> : stale ? <small className="cc-overview-orders-unavailable">Orders check unavailable</small> : null}
    {previewCount > 0 ? <button type="button" className="cc-overview-orders-button cc-overview-orders-test" onClick={onOpen}
      title={stale ? "Last known PNTEST count" : "Preview test orders only"} aria-label={previewCount + " new preview test orders. Open Orders"}>
      <span className="cc-overview-orders-new">NEW</span><strong>{previewCount}</strong><span>PNTEST{stale ? " · STALE" : ""}</span>
    </button> : previewCount === null ? <small className="cc-overview-orders-unavailable">PNTEST check unavailable</small> : null}
  </div>;
}
