import { supabase } from "./supabase";
import { createInFlightReads } from "./inFlightReads.mjs";

const read = createInFlightReads();
export function readPublishCandidates() {
  return read("publish-candidates", () => supabase.from("social_events")
    .select("*").in("status", ["ready", "scheduled"])
    .order("updated_at", { ascending: false }).limit(20));
}
