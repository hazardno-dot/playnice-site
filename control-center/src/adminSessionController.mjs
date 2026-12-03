// UI authorization is fail-closed. Server authorization remains independently required.
export function createAdminSessionController({ verify, publish }) {
  let generation = 0, disposed = false, session = null, status = "checking";
  let pendingUser = null;
  const userId = value => value?.user?.id || null;
  function emit(next) {
    status = next;
    if (!disposed) publish({ session, status });
  }
  function accept(nextSession, { force = false } = {}) {
    if (disposed) return null;
    const nextId = userId(nextSession);
    const previousId = userId(session);
    session = nextSession || null;
    if (!nextId) {
      generation++;
      pendingUser = null;
      emit("signed-out");
      return null;
    }
    // Preserve mounted editors only for a previously verified identical identity.
    if (!force && nextId === previousId && status === "authorized") return null;
    if (!force && nextId === pendingUser && status === "checking") return null;
    const ticket = ++generation;
    pendingUser = nextId;
    emit("checking");
    return async () => {
      if (disposed || ticket !== generation) return;
      let result;
      try {
        result = await verify(nextId);
      } catch {
        if (!disposed && ticket === generation) {
          pendingUser = null;
          emit("unavailable");
        }
        return;
      }
      if (disposed || ticket !== generation || userId(session) !== nextId) return;
      pendingUser = null;
      emit(result === true ? "authorized" : "denied");
    };
  }
  return {
    accept,
    retry: () => accept(session, { force: true }),
    unavailable() {
      if (disposed) return;
      generation++;
      pendingUser = null;
      emit("unavailable");
    },
    dispose() { disposed = true; generation++; pendingUser = null; }
  };
}
