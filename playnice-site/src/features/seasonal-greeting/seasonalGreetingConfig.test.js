import { SEASONAL_GREETING, isGreetingActive, shouldShowGreeting } from "./seasonalGreetingConfig";
import { auditSeasonalGreeting } from "./seasonalGreetingContract.mjs";

// Stable fixtures exercise the runtime contract independently of editorial settings.
const fixture = {
  id: "test-seasonal-campaign",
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
const now = Date.parse("2027-01-01T12:00:00+01:00");

test("generated editorial configuration satisfies the runtime contract", () => {
  expect(auditSeasonalGreeting(SEASONAL_GREETING).errors).toEqual([]);
  const start = Date.parse(SEASONAL_GREETING.startsAt);
  const end = Date.parse(SEASONAL_GREETING.endsAt);
  expect(isGreetingActive(SEASONAL_GREETING, start - 1)).toBe(false);
  expect(isGreetingActive(SEASONAL_GREETING, start)).toBe(SEASONAL_GREETING.enabled);
  expect(isGreetingActive(SEASONAL_GREETING, end - 1)).toBe(SEASONAL_GREETING.enabled);
  expect(isGreetingActive(SEASONAL_GREETING, end)).toBe(false);
  expect(shouldShowGreeting(SEASONAL_GREETING, start, SEASONAL_GREETING.standardMs)).toBe(SEASONAL_GREETING.enabled);
  expect(shouldShowGreeting(SEASONAL_GREETING, start, SEASONAL_GREETING.standardMs + SEASONAL_GREETING.greetingMs)).toBe(false);
});
test("seasonal greeting honors Montenegro start and exclusive expiry", () => {
  expect(isGreetingActive(fixture, Date.parse("2026-12-30T22:59:59Z"))).toBe(false);
  expect(isGreetingActive(fixture, Date.parse("2026-12-30T23:00:00Z"))).toBe(true);
  expect(isGreetingActive(fixture, Date.parse("2027-01-03T22:59:59Z"))).toBe(true);
  expect(isGreetingActive(fixture, Date.parse("2027-01-03T23:00:00Z"))).toBe(false);
});
test("disabled or invalid configuration fails closed", () => {
  expect(isGreetingActive({...fixture, enabled: false}, now)).toBe(false);
  expect(isGreetingActive({...fixture, endsAt: "invalid"}, now)).toBe(false);
});
test.each([[10000,5000],[10000,6000],[5000,3000],[60000,15000]])("rotation boundaries for %i / %i ms", (standardMs,greetingMs) => {
  const config = {...fixture, standardMs, greetingMs};
  const cycle = standardMs + greetingMs;
  for (const elapsed of [0, standardMs-1, cycle, cycle+standardMs-1]) expect(shouldShowGreeting(config,now,elapsed)).toBe(false);
  for (const elapsed of [standardMs, cycle-1, cycle+standardMs]) expect(shouldShowGreeting(config,now,elapsed)).toBe(true);
  expect(shouldShowGreeting(config,Date.parse(config.endsAt),standardMs)).toBe(false);
});
