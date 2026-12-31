import { SEASONAL_GREETING, isGreetingActive, shouldShowGreeting } from "./seasonalGreetingConfig";
const now = Date.parse("2027-01-01T12:00:00+01:00");

test("seasonal greeting honors Montenegro start and exclusive expiry", () => {
  expect(isGreetingActive(SEASONAL_GREETING, Date.parse("2026-12-30T22:59:59Z"))).toBe(false);
  expect(isGreetingActive(SEASONAL_GREETING, Date.parse("2026-12-30T23:00:00Z"))).toBe(true);
  expect(isGreetingActive(SEASONAL_GREETING, Date.parse("2027-01-03T22:59:59Z"))).toBe(true);
  expect(isGreetingActive(SEASONAL_GREETING, Date.parse("2027-01-03T23:00:00Z"))).toBe(false);
});
test("disabled or invalid configuration fails closed", () => {
  expect(isGreetingActive({...SEASONAL_GREETING, enabled: false}, now)).toBe(false);
  expect(isGreetingActive({...SEASONAL_GREETING, endsAt: "invalid"}, now)).toBe(false);
});
test("standard CTA for 10 seconds, greeting for 5 seconds", () => {
  for (const elapsed of [0, 9999, 15000, 24999]) expect(shouldShowGreeting(SEASONAL_GREETING, now, elapsed)).toBe(false);
  for (const elapsed of [10000, 14999, 25000]) expect(shouldShowGreeting(SEASONAL_GREETING, now, elapsed)).toBe(true);
  expect(shouldShowGreeting(SEASONAL_GREETING, Date.parse("2027-01-03T23:00:00Z"), 10000)).toBe(false);
});
