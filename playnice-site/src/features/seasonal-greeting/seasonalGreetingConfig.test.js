import { SEASONAL_GREETING, isGreetingActive } from "./seasonalGreetingConfig";

test("seasonal greeting honors Montenegro start and exclusive expiry", () => {
  expect(isGreetingActive(SEASONAL_GREETING, Date.parse("2026-12-30T22:59:59Z"))).toBe(false);
  expect(isGreetingActive(SEASONAL_GREETING, Date.parse("2026-12-30T23:00:00Z"))).toBe(true);
  expect(isGreetingActive(SEASONAL_GREETING, Date.parse("2027-01-03T22:59:59Z"))).toBe(true);
  expect(isGreetingActive(SEASONAL_GREETING, Date.parse("2027-01-03T23:00:00Z"))).toBe(false);
});
test("disabled or invalid configuration fails closed", () => {
  expect(isGreetingActive({...SEASONAL_GREETING, enabled: false}, Date.parse("2027-01-01"))).toBe(false);
  expect(isGreetingActive({...SEASONAL_GREETING, endsAt: "invalid"}, Date.parse("2027-01-01"))).toBe(false);
});
