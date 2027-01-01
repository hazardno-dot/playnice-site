// Shared by storefront, Control Center and controlled publish endpoint.
export const SEASONAL_CTA_ACTIONS = ["none","openShop","openGlobalVoices","openExhibition","openJournal","openCommunity"];
export function auditSeasonalGreeting(value = {}) {
  const errors = [];
  const id = typeof value.id === "string" ? value.id.trim() : "";
  const enabled = value.enabled === true;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 64) errors.push("Use a lowercase campaign ID (max 64 characters).");
  if (typeof value.enabled !== "boolean") errors.push("Enabled must be a boolean.");
  const dates = {};
  for (const key of ["startsAt", "endsAt"]) {
    const raw = typeof value[key] === "string" ? value[key].trim() : "";
    const time = Date.parse(raw);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/.test(raw) || !Number.isFinite(time)) errors.push(key + " requires an ISO date with explicit timezone.");
    dates[key] = raw;
  }
  if (!(Date.parse(dates.startsAt) < Date.parse(dates.endsAt))) errors.push("Expiry must be after start.");
  const timings = {};
  for (const [key, min, max] of [["standardMs", 5000, 60000], ["greetingMs", 3000, 15000]]) {
    const n = value[key];
    if (!Number.isInteger(n) || n < min || n > max || n % 1000 !== 0) errors.push(key + " must be a whole-second duration between " + min / 1000 + " and " + max / 1000 + " seconds.");
    timings[key] = n;
  }
  if (timings.greetingMs > timings.standardMs) errors.push("Greeting duration cannot exceed standard CTA duration.");
  const copy = {};
  for (const lang of ["sr", "en"]) {
    copy[lang] = {};
    for (const key of ["title", "subtitle"]) {
      const text = typeof value.copy?.[lang]?.[key] === "string" ? value.copy[lang][key].trim() : "";
      if (!text || [...text].length > 25 || /[\r\n\t]/.test(text)) errors.push(lang.toUpperCase() + " " + key + " must contain 1–25 characters on one line.");
      copy[lang][key] = text;
    }
  }
  const action = value.action ?? "none";
  if (!SEASONAL_CTA_ACTIONS.includes(action)) errors.push("Unsupported seasonal CTA action.");
  // Keep legacy generated configurations byte-for-byte compatible.
  return { payload: { id, enabled, ...dates, ...timings, copy, ...(action === "none" ? {} : { action }) }, errors };
}

export function renderSeasonalGreeting(value) {
  const { payload, errors } = auditSeasonalGreeting(value);
  if (errors.length) throw new Error(errors.join(" "));
  return "export const SEASONAL_GREETING = " + JSON.stringify(payload, null, 2) + ";\n";
}

export function parseSeasonalGreeting(source) {
  const prefix = "export const SEASONAL_GREETING = ";
  const text = source.trim();
  if (!text.startsWith(prefix) || !text.endsWith(";")) throw new Error("Unexpected seasonal config format.");
  const value = JSON.parse(text.slice(prefix.length, -1));
  const { payload, errors } = auditSeasonalGreeting(value);
  if (errors.length) throw new Error(errors.join(" "));
  return payload;
}


// V2 keeps the legacy single-campaign file readable; publishing writes the whole collection.
export function auditSeasonalCampaigns(value) {
  const errors = [];
  const list = Array.isArray(value?.campaigns) ? value.campaigns : value?.id ? [value] : [];
  if (!Array.isArray(value?.campaigns) && !value?.id) errors.push("Campaign collection is required.");
  if (Array.isArray(value?.campaigns) && value.version !== 2) errors.push("Unsupported campaign collection version.");
  if (list.length > 100) errors.push("Maximum 100 campaigns.");
  const ids = new Set();
  const campaigns = list.map(item => {
    const result = auditSeasonalGreeting(item || {});
    errors.push(...result.errors.map(error => (result.payload.id || "Campaign") + ": " + error));
    const priority = item?.priority ?? 10;
    if (!Number.isInteger(priority) || priority < 0 || priority > 999) errors.push("Priority must be an integer from 0 to 999.");
    if (ids.has(result.payload.id)) errors.push("Duplicate campaign ID: " + result.payload.id);
    ids.add(result.payload.id);
    return {...result.payload, priority};
  }).sort((a,b) => a.priority-b.priority || a.id.localeCompare(b.id));
  return {payload:{version:2,campaigns},errors};
}
export function parseSeasonalCampaigns(source) {
  const prefix = "export const SEASONAL_GREETING = ";
  const text = source.trim();
  if (!text.startsWith(prefix) || !text.endsWith(";")) throw new Error("Unexpected seasonal config format.");
  const result = auditSeasonalCampaigns(JSON.parse(text.slice(prefix.length,-1)));
  if(result.errors.length) throw new Error(result.errors.join(" "));
  return result.payload;
}
export function renderSeasonalCampaigns(value) {
  const {payload,errors}=auditSeasonalCampaigns(value);
  if(errors.length) throw new Error(errors.join(" "));
  return "export const SEASONAL_GREETING = " + JSON.stringify(payload,null,2) + ";\n";
}
// Every campaign gets its own standard phase followed by its promotional phase.
// Priority determines order, not starvation. Recalculate at schedule boundaries.
export function resolveCampaignPhase(value, now, started, globalVoicesAvailable=true) {
  const {payload,errors}=auditSeasonalCampaigns(value);
  if(errors.length || !Number.isFinite(now) || !Number.isFinite(started)) return {campaign:null,nextMs:null};
  const eligible=payload.campaigns.filter(c=>c.enabled&&(c.action!=="openGlobalVoices"||globalVoicesAvailable));
  const boundaries=eligible.flatMap(c=>[Date.parse(c.startsAt),Date.parse(c.endsAt)]);
  const nextBoundary=Math.min(Infinity,...boundaries.filter(t=>t>now));
  const active=eligible.filter(c=>Date.parse(c.startsAt)<=now&&now<Date.parse(c.endsAt));
  const anchor=Math.max(started,...boundaries.filter(t=>t<=now));
  const cycle=active.reduce((sum,c)=>sum+c.standardMs+c.greetingMs,0);
  if(!cycle) return {campaign:null,nextMs:Number.isFinite(nextBoundary)?nextBoundary-now:null};
  let phase=Math.max(0,now-anchor)%cycle;
  for(const c of active){
    const length=c.standardMs+c.greetingMs;
    if(phase<length){
      const standard=phase<c.standardMs;
      return {campaign:standard?null:c,nextMs:Math.min((standard?c.standardMs:length)-phase,nextBoundary-now)};
    }
    phase-=length;
  }
  return {campaign:null,nextMs:null};
}
