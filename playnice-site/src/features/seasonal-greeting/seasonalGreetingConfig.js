export const SEASONAL_GREETING = {
  id: "new-year-2027",
  enabled: true,
  startsAt: "2026-12-31T00:00:00+01:00",
  endsAt: "2027-01-04T00:00:00+01:00",
  copy: {
    sr: { kicker: "PLAYNICE VAM ŽELI", title: "Srećnu Novu 2027." },
    en: { kicker: "PLAYNICE WISHES YOU", title: "Happy New Year 2027" },
  },
};

export function isGreetingActive(config, now = Date.now()) {
  const start = Date.parse(config?.startsAt);
  const end = Date.parse(config?.endsAt);
  return Boolean(config?.enabled && config?.id && Number.isFinite(start) &&
    Number.isFinite(end) && start <= now && now < end);
}
