export const SEASONAL_GREETING = {
  id: "new-year-2027",
  enabled: true,
  startsAt: "2026-12-31T00:00:00+01:00",
  endsAt: "2027-01-04T00:00:00+01:00",
  standardMs: 10000,
  greetingMs: 5000,
  copy: {
    sr: { title: "Srećna Nova 2027.", subtitle: "VAŠ PLAYNICE" },
    en: { title: "Happy New Year 2027", subtitle: "WITH LOVE, PLAYNICE" },
  },
};

export function isGreetingActive(config, now = Date.now()) {
  const start = Date.parse(config?.startsAt);
  const end = Date.parse(config?.endsAt);
  return Boolean(config?.enabled && config?.id && Number.isFinite(start) &&
    Number.isFinite(end) && start <= now && now < end);
}

export function shouldShowGreeting(config, now, elapsed) {
  if (!isGreetingActive(config, now)) return false;
  const { standardMs, greetingMs } = config;
  if (!(standardMs > 0 && greetingMs > 0 && Number.isFinite(elapsed) && elapsed >= 0)) return false;
  return elapsed % (standardMs + greetingMs) >= standardMs;
}
