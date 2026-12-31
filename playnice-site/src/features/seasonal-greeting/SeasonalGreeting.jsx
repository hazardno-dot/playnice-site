import React, { useEffect, useState } from "react";
import { SEASONAL_GREETING, isGreetingActive } from "./seasonalGreetingConfig";
import "./SeasonalGreeting.css";

const storageKey = "playnice:seasonal-greeting:" + SEASONAL_GREETING.id;

export default function SeasonalGreeting({ lang, blocked }) {
  const [now, setNow] = useState(Date.now);
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem(storageKey) === "1"; }
    catch { return false; }
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    const sync = () => setNow(Date.now());
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (blocked || dismissed || !isGreetingActive(SEASONAL_GREETING, now)) return null;
  const copy = SEASONAL_GREETING.copy[lang] || SEASONAL_GREETING.copy.en;
  return (
    <aside className="seasonal-greeting" aria-label={copy.title}>
      <span className="seasonal-greeting__star" aria-hidden="true">✧</span>
      <span className="seasonal-greeting__copy">
        <small>{copy.kicker}</small>
        <strong>{copy.title}</strong>
      </span>
      <button type="button" className="seasonal-greeting__close"
        aria-label={lang === "sr" ? "Zatvori čestitku" : "Dismiss greeting"}
        onClick={() => {
          setDismissed(true);
          try { sessionStorage.setItem(storageKey, "1"); } catch {}
        }}>×</button>
    </aside>
  );
}
