import { useLayoutEffect, useRef } from "react";
import { announcementDuration } from "./announcementTiming";

export function useAnnouncementTiming(items, view) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const track = ref.current;
    if (!track) return undefined;
    let disposed = false;
    let previous = "";
    const measure = () => {
      if (disposed) return;
      const speed = Number(window.getComputedStyle(track).getPropertyValue("--announcement-speed").trim());
      const seconds = announcementDuration(track.getBoundingClientRect().width, speed);
      if (seconds === null) return;
      const duration = seconds.toFixed(3) + "s";
      if (duration !== previous) {
        track.style.setProperty("--announcement-duration", duration);
        previous = duration;
      }
    };
    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(track);
    window.addEventListener("resize", measure);
    document.fonts?.ready?.then(measure).catch(() => {});
    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [items, view]);
  return ref;
}
