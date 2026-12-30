export const ACTIVE_MODULE_KEY = "playnice_cc_active_module";

export function restoreActiveModule(storage, navigation, groups) {
  try {
    const saved = storage().getItem(ACTIVE_MODULE_KEY);
    if (navigation.some(section => section.items.some(item => item.name === saved))) return saved;
    return groups.find(group => group.name === saved)?.modules[0] || "Overview";
  } catch {
    return "Overview";
  }
}

export function rememberActiveModule(storage, active) {
  try { storage().setItem(ACTIVE_MODULE_KEY, active); } catch {}
}
