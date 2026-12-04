import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "./supabase";
import { createRequestGate } from "./editorRaceGuard.mjs";
import { generateSocialDraft, validateSocialDraftMedia } from "./socialDraft.mjs";
import "./social-readiness-bridge.css";

const CHANNELS = ["instagram_feed", "instagram_story", "facebook"];
const LABELS = {
  instagram_feed: "Instagram Feed",
  instagram_story: "Instagram Story",
  facebook: "Facebook",
};
const mediaSrc = (media) => String(media?.url || media?.src || "").trim();

function selectedQueueState() {
  const social = document.querySelector(".social-manager");
  if (!social) return null;
  const row = social.querySelector(".social-list > button.active");
  const eventId = String(row?.dataset?.socialEventId || "").trim();
  return eventId ? { eventId } : null;
}

function isApproved(event, channel, src) {
  const approval = event?.metadata?.social_media_approval?.[channel];
  return Boolean(approval?.approved) && String(approval?.src || "").trim() === String(src || "").trim();
}

export default function SocialReadinessBridge() {
  const [slot, setSlot] = useState(null);
  const [event, setEvent] = useState(null);
  const selectedRef = useRef("");
  const gate = useRef(createRequestGate());

  const loadSelected = async (force = false) => {
    const id = selectedQueueState()?.eventId || "";
    if (!id) { gate.current.invalidate(); selectedRef.current = ""; setEvent(null); return; }
    if (!force && id === selectedRef.current) return;
    if (id !== selectedRef.current) setEvent(null);
    selectedRef.current = id;
    const current = gate.current.begin();
    const { data, error } = await supabase.from("social_events").select("*").eq("id", id).maybeSingle();
    if (!current() || selectedQueueState()?.eventId !== id) return;
    setEvent(error ? null : data || null);
  };

  useEffect(() => {
    let observer;
    let raf = 0;
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const social = document.querySelector(".social-manager");
        const old = social?.querySelector(".social-media-readiness");
        if (!social || !old) { gate.current.invalidate(); selectedRef.current = ""; setEvent(null); setSlot(null); return; }
        old.style.display = "none";
        let node = social.querySelector("#social-readiness-bridge-slot");
        if (!node) {
          node = document.createElement("div");
          node.id = "social-readiness-bridge-slot";
          old.insertAdjacentElement("afterend", node);
        }
        setSlot(node);
        loadSelected(false);
      });
    };
    sync();
    observer = new MutationObserver(sync);
    observer.observe(document.querySelector(".main-stage") || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      gate.current.invalidate();
      const old = document.querySelector(".social-manager .social-media-readiness");
      if (old) old.style.display = "";
    };
  }, []);

  useEffect(() => {
    if (!slot) return;
    const channel = supabase.channel("social-readiness-bridge")
      .on("postgres_changes", { event: "*", schema: "public", table: "social_events" }, () => loadSelected(true))
      .subscribe();
    const onMediaUpdated = () => loadSelected(true);
    window.addEventListener("playnice:social-media-updated", onMediaUpdated);
    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener("playnice:social-media-updated", onMediaUpdated);
    };
  }, [slot]);

  const state = useMemo(() => {
    if (!event) return null;
    let draft;
    try { draft = generateSocialDraft(event); } catch { return null; }
    const readiness = validateSocialDraftMedia(draft);
    const activeChannels = Array.isArray(event.channels) && event.channels.length
      ? event.channels.filter((channel) => CHANNELS.includes(channel))
      : CHANNELS;
    const missing = readiness.blocking.filter((channel) => activeChannels.includes(channel));
    const fallback = readiness.fallback.filter((channel) => activeChannels.includes(channel));
    const unapproved = activeChannels.filter((channel) => {
      const media = draft?.[channel]?.media;
      return mediaSrc(media) && !fallback.includes(channel) && !isApproved(event, channel, mediaSrc(media));
    });

    if (missing.length) return {
      tone: "blocked",
      title: "MEDIA REQUIRED",
      detail: `Missing media: ${missing.map((channel) => LABELS[channel]).join(", ")}.`,
      ready: false,
    };
    if (fallback.length) return {
      tone: "blocked",
      title: "CANONICAL ASSET REQUIRED",
      detail: `${fallback.map((channel) => LABELS[channel]).join(", ")} still ${fallback.length === 1 ? "uses" : "use"} fallback media. Generate a safe asset or upload a prepared creative.`,
      ready: false,
    };
    if (unapproved.length) return {
      tone: "review",
      title: "VISUAL REVIEW REQUIRED",
      detail: `Approve visual for: ${unapproved.map((channel) => LABELS[channel]).join(", ")}. Approval is locked to the exact asset URL.`,
      ready: false,
    };
    return {
      tone: "ready",
      title: "READY CHECK CAN RUN",
      detail: activeChannels.length === 1
        ? `${LABELS[activeChannels[0]]} uses canonical media and its exact asset has visual approval. Backend will verify public availability before READY.`
        : "All active channels use canonical media and each exact asset has visual approval. Backend will verify public availability before READY.",
      ready: true,
    };
  }, [event]);

  if (!slot || !state) return null;
  return createPortal(
    <div className={`social-readiness-bridge ${state.tone}`}>
      <div><span>MEDIA READINESS</span><strong>{state.title}</strong></div>
      <p>{state.detail}</p>
    </div>,
    slot,
  );
}
