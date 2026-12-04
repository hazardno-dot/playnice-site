import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "./supabase";
import { readPublishCandidates } from "./socialPublishReads.js";
import { createRequestGate } from "./editorRaceGuard.mjs";
import { classifySocialMedia } from "./socialDraft.mjs";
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

const storyMedia = (event) => event?.approved_content?.instagram_story?.media || null;
const storyMediaSrc = (event) => String(storyMedia(event)?.src || storyMedia(event)?.url || "").trim();

const isJpegCandidate = (event) => {
  const src = storyMediaSrc(event);
  if (!src) return false;
  try {
    const pathname = new URL(src, "https://www.playniceshop.me").pathname.toLowerCase();
    return pathname.endsWith(".jpg") || pathname.endsWith(".jpeg");
  } catch {
    return false;
  }
};

const titleFor = (event) => event?.payload?.core?.shortName || event?.payload?.core?.name || event?.payload?.title?.sr || event?.payload?.name || event?.payload?.alt || event?.source_id || "Test event";
const PUBLISH_AUDIT_ACTION = "test_instagram_story_published";

export default function SocialInstagramStoryTestPublishBridge() {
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
    const candidate = (data || []).find((row) => isControlledPublishEvent(row) && (!Array.isArray(row.channels) || row.channels.includes("instagram_story")) && storyMediaSrc(row)) || null;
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
      let node = social.querySelector("#social-instagram-story-test-publish-slot");
      if (!node) {
        node = document.createElement("div");
        node.id = "social-instagram-story-test-publish-slot";
        const area = social.querySelector("#social-manual-publish-area");
        const facebook = area?.querySelector("#social-facebook-test-publish-slot");
        if (facebook) facebook.insertAdjacentElement("afterend", node);
        else if (area) area.appendChild(node);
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
    const channel = supabase.channel("social-instagram-story-test-publish-bridge")
      .on("postgres_changes", { event: "*", schema: "public", table: "social_events" }, loadEvent)
      .subscribe();
    return () => {
      gate.current.invalidate();
      window.removeEventListener("playnice:social-state-updated", refresh);
      supabase.removeChannel(channel);
    };
  }, [slot]);

  const eventTitle = useMemo(() => titleFor(event), [event]);
  const readiness = useMemo(() => classifySocialMedia(storyMedia(event), "instagram_story"), [event]);
  const jpegReady = useMemo(() => isJpegCandidate(event), [event]);
  const storyReady = Boolean(event && readiness.status === "ideal" && jpegReady);

  const publish = async () => {
    if (!storyReady || loading || published) return;
    const confirmed = window.confirm(`REAL INSTAGRAM STORY\n\nPublish the approved Instagram Story for “${eventTitle}” to @playnice.me now?\n\nThis creates a real public Instagram Story. Scheduler remains locked.`);
    if (!confirmed) return;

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
        body: JSON.stringify({ event_id: event.id, channel: "instagram_story" }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || `Instagram Story test publish failed (${response.status}).`);
      completedEventRef.current = event;
      setPublished({ created_at: payload?.published_at || new Date().toISOString(), details: payload?.result || {} });
      setMessage(`Published Instagram Story · ${payload?.result?.post_id || "Meta Story created"}`);
      await loadEvent();
    } catch (publishError) {
      setError(publishError?.message || String(publishError));
    } finally {
      setLoading(false);
    }
  };

  if (!slot || (!event && !message && !error)) return null;

  const statusText = published
    ? "PUBLISHED ✓"
    : !event
      ? "NO STORY MEDIA"
      : readiness.status === "ideal" && jpegReady
        ? "IDEAL · READY"
      : readiness.status === "ideal"
        ? "IDEAL FORMAT · JPEG REQUIRED"
        : `${readiness.label} · DO NOT PUBLISH TO STORY`;

  const description = published
    ? "Instagram Story was published successfully. This channel is locked for this Social event."
    : !event
      ? "Create a Social post, approve a dedicated Story asset, then mark it READY."
      : readiness.status !== "ideal"
      ? `${readiness.reason || "Story media is not ideal."} Publish is blocked until a dedicated 9:16 / Story / vertical asset is approved.`
      : !jpegReady
        ? "Story format is ideal, but the controlled v1 transport currently requires JPEG media."
        : "Dedicated Story media is approved and ready. v1 publishes the image only; interactive stickers and scheduler remain out of scope.";

  return createPortal(
    <section className="social-instagram-test-publish">
      <div className="social-instagram-test-copy">
        <span>INSTAGRAM STORY · MANUAL PUBLISH</span>
        <strong>{event ? eventTitle : "No approved Story publish candidate"}</strong>
        <p>{statusText}</p>
        <p>{description}</p>
      </div>
      <div className="social-instagram-test-actions">
        {message ? <small className="ok">{message}</small> : null}
        {error ? <small className="error">{error}</small> : null}
        <button type="button" onClick={publish} disabled={!storyReady || loading || Boolean(published)}>{loading ? "Publishing…" : published ? "Published ✓" : "Publish Instagram Story"}</button>
      </div>
    </section>,
    slot,
  );
}
