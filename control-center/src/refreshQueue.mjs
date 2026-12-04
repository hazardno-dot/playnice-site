// Serialize refresh work, coalescing bursts while preserving trailing invalidations.
// Each lifecycle owns its own scheduler. No timers, global caches or hidden writes.
export function createRefreshQueue(run, onError = () => {}) {
  let running = false, disposed = false;
  const pending = new Set();
  async function drain() {
    if (running || disposed) return;
    running = true;
    try {
      while (!disposed && pending.size) {
        const keys = [...pending]; pending.clear();
        try { await run(keys, () => !disposed); }
        catch (error) { if (!disposed) onError(error, keys); }
      }
    } finally { running = false; }
  }
  return {
    request(...keys) {
      if (disposed) return;
      for (const key of keys) pending.add(key);
      void drain();
    },
    dispose() { disposed = true; pending.clear(); }
  };
}
