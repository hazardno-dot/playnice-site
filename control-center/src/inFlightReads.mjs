// In-flight reads only: no persistent cache, no credentials or writes.
// Identical concurrent consumers share a promise; later refreshes read again.
export function createInFlightReads() {
  const pending = new Map();
  return (key, read) => {
    if (pending.has(key)) return pending.get(key);
    const promise = Promise.resolve().then(read).finally(() => {
      if (pending.get(key) === promise) pending.delete(key);
    });
    pending.set(key, promise);
    return promise;
  };
}
