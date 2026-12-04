import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "./supabase";
import { readPublishCandidates } from "./socialPublishReads.js";
import { createRequestGate } from "./editorRaceGuard.mjs";
import "./social-instagram-test-publish.css";

const CANONICAL_PUBLISH_PRODUCERS = new Set(["sync-publish-status", "finalize-hero-apply", "sync-journal-publish-status"]);
const isControlledPublishEvent = (event) => Boolean(
  event?.metadata?.test ||
  event?.metadata?.replay ||
  event?.metadata?.manual_product_post ||
  event?.metadata?.manual_hero_post ||
  event?.metadata?.manual_journal_post ||
  CANONICAL_PUBLISH_PRODUCERS.has(String(event?.metadata?.producer || "")) ||
  String(event?.metadata?.producer || "").startsWith("social-manual-") ||
  String(event?.metadata?.producer || "") === "sync-publish-status" ||
  String(event?.source_id || "").includes("--shadow-test-") ||
  String(event?.source_id || "").includes("--shadow-replay-") ||
  String(event?.source_id || "").includes("--manual-social-")
);

const feedMediaSrc = (event) => String(
  event?.approved_content?.instagram_feed?.media?.src ||
  event?.approved_content?.instagram_feed?.media?.url ||
  ""
).trim();

const isJpegCandidate = (event) => {
  const src = feedMediaSrc(event);
  if (!src) return false;
  try {
    const pathname = new URL(src, "https://www.playniceshop.me").pathname.toLowerCase();
    return pathname.endsWith(".jpg") || pathname.endsWith(".jpeg");
  } catch {
    return false;
  }
};

const titleFor = (event) => event?.payload?.core?.shortName || event?.payload?.core?.name || event?.payload?.title?.sr || event?.payload?.name || event?.payload?.alt || event?.source_id || "Test event";
const PUBLISH_AUDIT_ACTION = "test_instagram_feed_published";

export default function SocialInstagramTestPublishBridge() {
  const [slot, setSlot] = useState(null);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [published, setPublished] = useState(null);
  const completedEventRef = useRef(null);

  const gate = useRef(createRequestGate());
  const loadEvent = async () => {
    if (!document.querySelector(".social-manager")) return;
    const current = gate.current.begin();
    const { data, error: readError } = await readPublishCandidates();
    if (!current()) return;
    if (readError) { setEvent(null); setPublished(null); setError(readError.message); return; }
    const candidate = (data || []).find((row) => isControlledPublishEvent(row) && (!Array.isArray(row.channels) || row.channels.includes("instagram_feed")) && isJpegCandidate(row)) || null;
    if (!candidate && completedEventRef.current) {
      setEvent(completedEventRef.current);
      return;
    }
    if (candidate && completedEventRef.current?.id !== candidate.id) completedEventRef.current = null;
    setEvent(null);
    setPublished(null);
    if (!candidate) {
      setPublished(null);
      return;
    }
    const { data: auditRows, error: auditError } = await supabase
      .from("social_audit_log")
      .select("created_at,details")
      .eq("social_event_id", candidate.id)
      .eq("action", PUBLISH_AUDIT_ACTION)
      .order("created_at", { ascending: false })
      .limit(1);
    if (!current()) return;
    if (auditError) { setError(auditError.message); return; }
    setPublished(Array.isArray(auditRows) && auditRows.length ? auditRows[0] : null);
    setEvent(candidate);
  };

  useEffect(() => {
    let observer;
    const attach = () => {
      const social = document.querySelector(".social-manager");
      if (!social) { setSlot(null); return; }
      let node = social.querySelector("#social-instagram-test-publish-slot");
      if (!node) {
        node = document.createElement("div");
        node.id = "social-instagram-test-publish-slot";
        const area = social.querySelector("#social-manual-publish-area");
        if (area) area.appendChild(node);
        else social.appendChild(node);
      }
      setSlot(node);
    };
    attach();
    observer = new MutationObserver(attach);
    observer.observe(document.querySelector(".main-stage") || document.body, { childList: true, subtree: true });
    return () => { gate.current.invalidate(); observer.disconnect(); };
  }, []);

  useEffect(() => {
    if (!slot) return;
    loadEvent();
    const refresh = () => loadEvent();
    window.addEventListener("playnice:social-state-updated", refresh);
    const channel = supabase.channel("social-instagram-test-publish-bridge")
      .on("postgres_changes", { event: "*", schema: "public", table: "social_events" }, loadEvent)
      .subscribe();
    return () => {
      gate.current.invalidate();
      window.removeEventListener("playnice:social-state-updated", refresh);
      supabase.removeChannel(channel);
    };
  }, [slot]);

  const eventTitle = useMemo(() => titleFor(event), [event]);
  const carouselSize = event?.approved_content?.instagram_feed?.carousel?.length || 0;

  const publishLock = useRef(false);
  const publish = async () => {
    if (!event || loading || published || publishLock.current) return;
    const confirmed = window.confirm(`REAL INSTAGRAM POST\n\nPublish the approved ${carouselSize ? `${carouselSize}-image carousel` : "Instagram Feed"} for “${eventTitle}” to @playnice.me now?\n\nThis creates a real public Instagram post. Facebook, Story and scheduler remain locked.`);
    if (!confirmed) return;

    publishLock.current = true;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const { data: refreshData } = await supabase.auth.refreshSession().catch(() => ({ data: null }));
      let token = refreshData?.session?.access_token;
      if (!token) {
        const { data } = await supabase.auth.getSession();
        token = data?.session?.access_token;
      }
      if (!token) throw new Error("Authenticated admin session is required.");

      const response = await fetch("/api/social-instagram-feed-test-publish", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ event_id: event.id }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || `Instagram test publish failed (${response.status}).`);
      completedEventRef.current = event;
      setPublished({ created_at: payload?.published_at || new Date().toISOString(), details: payload?.result || {} });
      setMessage(`Published Instagram Feed post · ${payload?.result?.post_id || "Meta post created"}`);
      if (payload?.archived) {
        // Both configured channels are published; close the active campaign immediately.
        completedEventRef.current = null;
        setEvent(null);
        window.dispatchEvent(new CustomEvent("playnice:social-campaign-published", {
          detail: { event_id: event.id, channels: ["instagram_feed", "facebook"] },
        }));
      } else {
        await loadEvent();
      }
    } catch (publishError) {
      setError(publishError?.message || String(publishError));
    } finally {
      publishLock.current = false;
      setLoading(false);
    }
  };

  if (!slot || (!event && !message && !error)) return null;
  return createPortal(
    <section className="social-instagram-test-publish">
      <div className="social-instagram-test-copy">
        <span>INSTAGRAM FEED · MANUAL PUBLISH</span>
        <strong>{event ? eventTitle : "No approved JPEG publish candidate"}</strong>
        <p>{event ? (Array.isArray(event.approved_content?.instagram_feed?.carousel) ? `Approved carousel · ${event.approved_content.instagram_feed.carousel.length} images · controlled manual publishing.` : "Approved JPEG media is ready for controlled manual publishing.") : "Create a Social post, approve its Feed visual, then mark it READY."}</p>
      </div>
      <div className="social-instagram-test-actions">
        {message ? <small className="ok">{message}</small> : null}
        {error ? <small className="error">{error}</small> : null}
        <button type="button" onClick={publish} disabled={!event || loading || Boolean(published)}>{loading ? "Publishing…" : published ? "Published ✓" : "Publish Instagram Feed"}</button>
      </div>
    </section>,
    slot,
  );
}
