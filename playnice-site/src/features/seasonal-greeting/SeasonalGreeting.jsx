import React, { useEffect, useState } from "react";
import { SEASONAL_GREETING, shouldShowGreeting } from "./seasonalGreetingConfig";
import "./SeasonalGreeting.css";

export default function SeasonalGreeting({ lang, label, sublabel }) {
  const [started] = useState(Date.now);
  const [now, setNow] = useState(Date.now);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(media.matches);
    media.addEventListener?.("change", syncMotion);
    syncMotion();
    return () => media.removeEventListener?.("change", syncMotion);
  }, []);

  useEffect(() => {
    const end = Date.parse(SEASONAL_GREETING.endsAt);
    if (!SEASONAL_GREETING.enabled || !Number.isFinite(end) || Date.now() >= end || reducedMotion) return undefined;
    let timer;
    const sync = () => {
      window.clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      if (time >= end) return;
      const cycle = SEASONAL_GREETING.standardMs + SEASONAL_GREETING.greetingMs;
      const phase = Math.max(0, time - started) % cycle;
      const nextPhase = phase < SEASONAL_GREETING.standardMs ? SEASONAL_GREETING.standardMs : cycle;
      const start = Date.parse(SEASONAL_GREETING.startsAt);
      const next = time < start ? start - time : nextPhase - phase;
      timer = window.setTimeout(sync, Math.max(1, Math.min(next, end - time, 2147483647)));
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [started, reducedMotion]);

  const festive = !reducedMotion && shouldShowGreeting(SEASONAL_GREETING, now, Math.max(0, now - started));
  const copy = SEASONAL_GREETING.copy[lang] || SEASONAL_GREETING.copy.en;
  return (
    <span className="sticky-cta-copy seasonal-cta-copy" aria-hidden="true">
      <span className="seasonal-cta-standard">
        <strong>{label}</strong>
        <small>{sublabel}</small>
      </span>
      {festive && (
        <span className="seasonal-cta-festive">
          <strong>✧ {copy.title}</strong>
          <small>{copy.subtitle}</small>
        </span>
      )}
    </span>
  );
}
