import { SEASONAL_GREETING } from "./seasonalGreeting.generated";
import { auditSeasonalGreeting } from "./seasonalGreetingContract.mjs";
export { SEASONAL_GREETING };


export function isGreetingActive(config, now = Date.now()) {
  const start = Date.parse(config?.startsAt);
  const end = Date.parse(config?.endsAt);
  return Boolean(config?.enabled && auditSeasonalGreeting(config).errors.length === 0 && Number.isFinite(start) &&
    Number.isFinite(end) && start <= now && now < end);
}

export function shouldShowGreeting(config, now, elapsed) {
  if (!isGreetingActive(config, now)) return false;
  const { standardMs, greetingMs } = config;
  if (!(standardMs > 0 && greetingMs > 0 && Number.isFinite(elapsed) && elapsed >= 0)) return false;
  return elapsed % (standardMs + greetingMs) >= standardMs;
}
