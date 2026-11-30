const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO = "hazardno-dot/playnice-site";
const [OWNER, REPO_NAME] = REPO.split("/");

const json = (res, status, body) => res.status(status).json(body);
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function supabaseFetch(path, token, options = {}) {
  return fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
}

async function github(path, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(data?.message || `GitHub request failed (${response.status})`);
  return data;
}

const normalizeCsv = (v) => Array.isArray(v)
  ? v.map(String).map((s) => s.trim()).filter(Boolean)
  : String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);

const normalizeSizes = (value) =>
  Object.keys(value || {})
    .sort((a, b) => {
      const aMl = Number.parseFloat(a);
      const bMl = Number.parseFloat(b);
      if (Number.isFinite(aMl) && Number.isFinite(bMl)) return aMl - bMl;
      return a.localeCompare(b);
    })
    .reduce((out, key) => {
      const n = Number(value[key]);
      out[key] = Number.isFinite(n) ? n : value[key];
      return out;
    }, {});

const stable = (value) => {
  const normalize = (v) => {
    if (Array.isArray(v)) return v.map(normalize);
    if (v && typeof v === "object") return Object.keys(v).sort().reduce((out, key) => {
      out[key] = normalize(v[key]);
      return out;
    }, {});
    return v;
  };
  return JSON.stringify(normalize(value ?? null));
};

const displayValue = (value) => typeof value === "string" ? value : JSON.stringify(value);

const normalizeDiscount = (value) => {
  if (!value || typeof value !== "object") return null;
  const size = String(value.size || "").trim();
  const percent = Number(value.percent);
  return size && Number.isFinite(percent) ? { size, percent } : null;
};

const valueForField = (field, core) => {
  if (field === "rating") return Number(core?.rating);
  if (field === "moods") return normalizeCsv(core?.moods);
  if (field === "sizes") return normalizeSizes(core?.sizes || {});
  if (field === "discount") return normalizeDiscount(core?.discount);
  return String(core?.[field] ?? "");
};

function scanObject(source, braceStart, label) {
  let depth = 0;
  let quote = "";
  let escapedChar = false;
  for (let i = braceStart; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (escapedChar) escapedChar = false;
      else if (ch === "\\") escapedChar = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return { start: braceStart, end: i + 1, block: source.slice(braceStart, i + 1) };
    }
  }
  throw new Error(`Could not determine object boundary for ${label}.`);
}

function findProductBlock(source, slug) {
  const slugRegex = new RegExp(`\\bslug\\s*:\\s*["']${escapeRegex(slug)}["']`);
  const slugMatch = slugRegex.exec(source);
  if (!slugMatch) throw new Error(`Could not locate ${slug} in main catalog.`);
  const prefix = source.slice(0, slugMatch.index);
  const objectStarts = [...prefix.matchAll(/(?:^|\n)[ \t]*\{/g)];
  const candidate = objectStarts.at(-1);
  if (!candidate) throw new Error(`Could not locate product object for ${slug}.`);
  const start = candidate.index + candidate[0].lastIndexOf("{");
  const located = scanObject(source, start, slug);
  if (!slugRegex.test(located.block)) throw new Error(`Could not safely locate product object for ${slug}.`);
  return located;
}

function findNamedObjectBlock(source, objectKey, label = "data object") {
  const re = new RegExp(`(["'])${escapeRegex(objectKey)}\\1\\s*:\\s*\\{`);
  const match = re.exec(source);
  if (!match) throw new Error(`Could not locate ${objectKey} in ${label}.`);
  const braceStart = source.indexOf("{", match.index);
  return scanObject(source, braceStart, objectKey);
}

function findChildObjectBlock(block, property) {
  const re = new RegExp(`(?:^|\\n|\\{)\\s*(?:["']${escapeRegex(property)}["']|${escapeRegex(property)})\\s*:\\s*\\{`);
  const match = re.exec(block);
  if (!match) throw new Error(`Could not locate nested ${property} object.`);
  const braceStart = block.indexOf("{", match.index);
  return scanObject(block, braceStart, property);
}

function locatePropertyValue(block, property) {
  const re = new RegExp(`(?:^|\\n|\\{)\\s*(?:["']${escapeRegex(property)}["']|${escapeRegex(property)})\\s*:\\s*`);
  const match = re.exec(block);
  if (!match) throw new Error(`Could not locate ${property} in object.`);
  const start = match.index + match[0].length;
  let square = 0;
  let curly = 0;
  let paren = 0;
  let quote = "";
  let escapedChar = false;
  for (let i = start; i < block.length; i += 1) {
    const ch = block[i];
    if (quote) {
      if (escapedChar) escapedChar = false;
      else if (ch === "\\") escapedChar = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "[") square += 1;
    else if (ch === "]") square -= 1;
    else if (ch === "{") curly += 1;
    else if (ch === "}") {
      if (curly > 0) curly -= 1;
      else if (square === 0 && paren === 0) return { start, end: i };
    } else if (ch === "(") paren += 1;
    else if (ch === ")") paren -= 1;
    else if (ch === "," && square === 0 && curly === 0 && paren === 0) return { start, end: i };
  }
  throw new Error(`Could not read ${property} value.`);
}

function parseJsLiteral(raw) {
  const text = raw.trim();
  if (!text.length) return "";
  if (/^-?\d+(?:\.\d+)?$/.test(text)) return Number(text);
  try { return JSON.parse(text); } catch {
    if ((text.startsWith("'") && text.endsWith("'")) || (text.startsWith('"') && text.endsWith('"'))) return text.slice(1, -1);
  }
  throw new Error(`Unsupported catalog value syntax: ${text.slice(0, 80)}`);
}

function serializeField(field, value) {
  if (field === "rating") return String(Number(value));
  return JSON.stringify(value);
}

function patchStringArrayRaw(raw, baselineValue, draftValue, label) {
  const liveValue = parseJsLiteral(raw);
  const liveNormalized = normalizeCsv(liveValue);
  const baselineNormalized = normalizeCsv(baselineValue);
  const draftNormalized = normalizeCsv(draftValue);
  if (stable(liveNormalized) !== stable(baselineNormalized)) throw new Error(`LIVE DRIFT: ${label} changed after preparation.`);
  if (liveNormalized.length !== draftNormalized.length) throw new Error(`Controlled Apply can replace existing ${label} slots, but cannot add or remove slots yet.`);
  let index = 0;
  const nextRaw = raw.replace(/(["'])([^"']*)\1/g, (match, quote) => {
    if (index >= draftNormalized.length) return match;
    const next = String(draftNormalized[index]);
    index += 1;
    const escaped = next.replace(/\\/g, "\\\\").replace(new RegExp(quote, "g"), `\\${quote}`);
    return `${quote}${escaped}${quote}`;
  });
  if (index !== draftNormalized.length) throw new Error(`Could not preserve ${label} array formatting safely.`);
  return nextRaw;
}

function patchSizesRaw(raw, baselineValue, draftValue) {
  const liveValue = parseJsLiteral(raw);
  const liveNormalized = normalizeSizes(liveValue);
  if (stable(liveNormalized) !== stable(baselineValue)) throw new Error(`LIVE DRIFT: main sizes are ${displayValue(liveNormalized)}, preparation baseline expected ${displayValue(baselineValue)}.`);
  const draftEntries = Object.entries(draftValue || {});
  if (!draftEntries.length) throw new Error("At least one size is required.");
  for (const [key, value] of draftEntries) {
    if (!String(key).trim()) throw new Error("Size label cannot be empty.");
    if (!Number.isFinite(Number(value)) || Number(value) <= 0) throw new Error(`Invalid price for ${key}.`);
  }
  const quoteMatch = raw.trim().match(/[{,]\s*(["'])[^"']+\1\s*:/);
  const quote = quoteMatch?.[1] || '"';
  const separatorMatch = raw.trim().match(/,([ \t]*)["']/);
  const separator = `,${separatorMatch?.[1] ?? " "}`;
  const beforeBrace = raw.slice(0, raw.indexOf("{") + 1);
  const afterBrace = raw.slice(raw.lastIndexOf("}"));
  const rendered = draftEntries.map(([key, value]) => {
    const escaped = String(key).replace(/\\/g, "\\\\").replace(new RegExp(quote, "g"), `\\${quote}`);
    return `${quote}${escaped}${quote}: ${Number(value)}`;
  }).join(separator);
  const innerLeading = /\{(\s*)/.exec(raw)?.[1] ?? " ";
  const innerTrailing = /(\s*)\}/.exec(raw)?.[1] ?? " ";
  return `${beforeBrace}${innerLeading}${rendered}${innerTrailing}${afterBrace}`;
}

function patchFlexibleStringArrayRaw(raw, baselineValue, draftValue, label) {
  const liveValue = parseJsLiteral(raw);
  const liveNormalized = normalizeCsv(liveValue);
  const baselineNormalized = normalizeCsv(baselineValue);
  const draftNormalized = normalizeCsv(draftValue);
  if (stable(liveNormalized) !== stable(baselineNormalized)) throw new Error(`LIVE DRIFT: ${label} changed after preparation.`);
  if (!draftNormalized.length) throw new Error(`${label} cannot be empty.`);
  const quoteMatch = raw.match(/(["'])[^"']*\1/);
  const quote = quoteMatch?.[1] || '"';
  const separatorMatch = raw.match(/,([ \t]*)["']/);
  const separator = `,${separatorMatch?.[1] ?? " "}`;
  const leading = raw.match(/^\s*/)?.[0] || "";
  const trailing = raw.match(/\s*$/)?.[0] || "";
  const rendered = draftNormalized.map((value) => {
    const escaped = String(value).replace(/\\/g, "\\\\").replace(new RegExp(quote, "g"), `\\${quote}`);
    return `${quote}${escaped}${quote}`;
  }).join(separator);
  return `${leading}[${rendered}]${trailing}`;
}

function patchProperty(block, field, baselineValue, draftValue) {
  const range = locatePropertyValue(block, field);
  const liveRaw = block.slice(range.start, range.end);
  if (field === "sizes") return block.slice(0, range.start) + patchSizesRaw(liveRaw, baselineValue, draftValue) + block.slice(range.end);
  if (field === "moods") return block.slice(0, range.start) + patchStringArrayRaw(liveRaw, baselineValue, draftValue, "moods") + block.slice(range.end);
  const liveValue = parseJsLiteral(liveRaw);
  const liveNormalized = field === "rating" ? Number(liveValue) : String(liveValue ?? "");
  if (stable(liveNormalized) !== stable(baselineValue)) throw new Error(`LIVE DRIFT: main ${field} is ${displayValue(liveNormalized)}, preparation baseline expected ${displayValue(baselineValue)}.`);
  return block.slice(0, range.start) + serializeField(field, draftValue) + block.slice(range.end);
}

function readDiscount(block) {
  try {
    const located = findChildObjectBlock(block, "discount");
    const sizeRange = locatePropertyValue(located.block, "size");
    const percentRange = locatePropertyValue(located.block, "percent");
    return {
      size: String(parseJsLiteral(located.block.slice(sizeRange.start, sizeRange.end)) || "").trim(),
      percent: Number(parseJsLiteral(located.block.slice(percentRange.start, percentRange.end))),
    };
  } catch {
    return null;
  }
}

function renderDiscount(value) {
  const normalized = normalizeDiscount(value);
  if (!normalized) return "";
  return `    discount: {\n      size: ${JSON.stringify(normalized.size)},\n      percent: ${normalized.percent}\n    }`;
}

function patchDiscount(block, baselineValue, draftValue) {
  const baseline = normalizeDiscount(baselineValue);
  const next = normalizeDiscount(draftValue);
  const live = readDiscount(block);
  if (stable(live) !== stable(baseline)) {
    throw new Error(`LIVE DRIFT: main discount is ${displayValue(live)}, preparation baseline expected ${displayValue(baseline)}.`);
  }
  if (stable(live) === stable(next)) return block;

  if (live) {
    const located = findChildObjectBlock(block, "discount");
    const lineStart = block.lastIndexOf("\n", located.start);
    const propertyStart = lineStart >= 0 ? lineStart : 0;
    if (!next) {
      let before = block.slice(0, propertyStart);
      const lastNonSpace = before.search(/,\s*$/);
      if (lastNonSpace >= 0) before = before.replace(/,\s*$/, "");
      return before + block.slice(located.end);
    }
    return block.slice(0, propertyStart) + "\n" + renderDiscount(next) + block.slice(located.end);
  }

  if (!next) return block;
  const closingLine = block.lastIndexOf("\n");
  if (closingLine < 0) throw new Error("Could not locate product closing line for discount insertion.");
  const before = block.slice(0, closingLine).replace(/\s+$/, "");
  const after = block.slice(closingLine);
  return `${before},\n${renderDiscount(next)}${after}`;
}

function noteMapChangesBetween(baselineNoteMap = {}, approvedNoteMap = {}) {
  return ["top", "heart", "base"].map((field) => {
    const live = normalizeCsv(baselineNoteMap?.[field]);
    const next = normalizeCsv(approvedNoteMap?.[field]);
    return { section: "Note Map", field, live, next, changed: stable(live) !== stable(next) };
  }).filter((item) => item.changed);
}

function patchNoteMap(block, baselineNoteMap = {}, approvedNoteMap = {}) {
  const located = findChildObjectBlock(block, "noteMap");
  let child = located.block;
  for (const field of ["top", "heart", "base"]) {
    const before = normalizeCsv(baselineNoteMap?.[field]);
    const after = normalizeCsv(approvedNoteMap?.[field]);
    if (stable(before) === stable(after)) continue;
    const range = locatePropertyValue(child, field);
    const raw = child.slice(range.start, range.end);
    child = child.slice(0, range.start) + patchFlexibleStringArrayRaw(raw, before, after, `noteMap.${field}`) + child.slice(range.end);
  }
  return block.slice(0, located.start) + child + block.slice(located.end);
}

function inspiredByChangesBetween(baselineCore = {}, approvedCore = {}) {
  const changes = [];
  for (const field of ["name", "short"]) {
    const live = String(baselineCore?.inspiredBy?.[field] ?? "");
    const next = String(approvedCore?.inspiredBy?.[field] ?? "");
    if (live !== next) changes.push({ section: "Inspired By", field, live, next });
  }
  return changes;
}

function patchInspiredBy(block, baselineValue = {}, approvedValue = {}) {
  const located = findChildObjectBlock(block, "inspiredBy");
  let child = located.block;
  for (const field of ["name", "short"]) {
    const before = String(baselineValue?.[field] ?? "");
    const after = String(approvedValue?.[field] ?? "");
    if (before === after) continue;
    const range = locatePropertyValue(child, field);
    const live = String(parseJsLiteral(child.slice(range.start, range.end)) ?? "");
    if (live !== before) throw new Error(`LIVE DRIFT: inspiredBy.${field} changed after preparation.`);
    child = child.slice(0, range.start) + JSON.stringify(after) + child.slice(range.end);
  }
  return block.slice(0, located.start) + child + block.slice(located.end);
}

function recommendationsChangeBetween(baselineCore = {}, approvedCore = {}) {
  const live = normalizeCsv(baselineCore.recommendations);
  const next = normalizeCsv(approvedCore.recommendations);
  return stable(live) === stable(next) ? [] : [{ section: "Recommendations", field: "recommendations", live, next }];
}

function patchRecommendations(block, baselineValue, approvedValue) {
  const range = locatePropertyValue(block, "recommendations");
  const raw = block.slice(range.start, range.end);
  return block.slice(0, range.start) + patchStringArrayRaw(raw, baselineValue, approvedValue, "recommendations") + block.slice(range.end);
}

function readWearBlock(block) {
  const out = {};
  for (const lang of ["sr", "en"]) {
    const range = locatePropertyValue(block, lang);
    out[lang] = String(parseJsLiteral(block.slice(range.start, range.end)) ?? "");
  }
  return out;
}

function patchWearBlock(block, baselineWear, approvedWear, label = "Wear Context") {
  const liveWear = readWearBlock(block);
  const baseline = { sr: String(baselineWear?.sr ?? ""), en: String(baselineWear?.en ?? "") };
  if (stable(liveWear) !== stable(baseline)) throw new Error(`LIVE DRIFT: ${label} changed after preparation. Main is ${displayValue(liveWear)}, baseline expected ${displayValue(baseline)}.`);
  let nextBlock = block;
  for (const lang of ["sr", "en"]) {
    const before = String(baselineWear?.[lang] ?? "");
    const after = String(approvedWear?.[lang] ?? "");
    if (before === after) continue;
    const range = locatePropertyValue(nextBlock, lang);
    nextBlock = nextBlock.slice(0, range.start) + JSON.stringify(after) + nextBlock.slice(range.end);
  }
  return nextBlock;
}

function contextChangesBetween(section, baselineContext = {}, approvedContext = {}) {
  return ["sr", "en"].map((lang) => ({
    section,
    field: lang,
    live: String(baselineContext?.[lang] ?? ""),
    next: String(approvedContext?.[lang] ?? ""),
    changed: String(baselineContext?.[lang] ?? "") !== String(approvedContext?.[lang] ?? ""),
  })).filter((item) => item.changed);
}

function wearContextProductNames(source) {
  return [...source.matchAll(/^[ \t]{2,}("(?:\\.|[^"\\])*")[ \t]*:[ \t]*\{/gm)].map((match) => {
    try { return JSON.parse(match[1]); } catch { return ""; }
  }).filter(Boolean);
}

function findArrayObjectBlocks(source, label) {
  const arrayStart = source.indexOf("[");
  if (arrayStart < 0) throw new Error(`Could not locate array in ${label}.`);
  const blocks = [];
  let depth = 0;
  let quote = "";
  let escaped = false;
  for (let i = arrayStart; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "[") { depth += 1; continue; }
    if (ch === "]") {
      depth -= 1;
      if (depth === 0) break;
      continue;
    }
    if (ch === "{" && depth === 1) {
      const located = scanObject(source, i, `${label}[${blocks.length}]`);
      blocks.push(located);
      i = located.end - 1;
    }
  }
  if (!blocks.length) throw new Error(`Could not locate editorial context entries in ${label}.`);
  return blocks;
}

async function resolveEditorialContextIndex(productName, expectedIndex) {
  const filePath = "playnice-site/src/data/products/productWearContext.js";
  const file = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${filePath}?ref=main`);
  const source = Buffer.from(file.content, "base64").toString("utf8");
  const names = wearContextProductNames(source);
  const index = names.indexOf(productName);
  if (index < 0) throw new Error(`LIVE DRIFT: ${productName} is missing from Wear Context order.`);
  if (!Number.isInteger(expectedIndex) || expectedIndex < 0) throw new Error("Editorial context baseline index is missing. Prepare the draft again.");
  if (index !== expectedIndex) throw new Error(`LIVE DRIFT: editorial context index changed after preparation (${expectedIndex} → ${index}). Prepare again.`);
  return index;
}

async function patchEditorialContext(prefix, label, index, baselineContext, approvedContext, stageFile) {
  let offset = 0;
  for (let part = 1; part <= 4; part += 1) {
    const filePath = `playnice-site/src/data/products/${prefix}.part${part}.js`;
    const file = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${filePath}?ref=main`);
    const source = Buffer.from(file.content, "base64").toString("utf8");
    const blocks = findArrayObjectBlocks(source, filePath);
    if (index < offset + blocks.length) {
      const target = blocks[index - offset];
      const nextBlock = patchWearBlock(target.block, baselineContext, approvedContext, label);
      const nextSource = source.slice(0, target.start) + nextBlock + source.slice(target.end);
      stageFile(filePath, nextSource);
      return filePath;
    }
    offset += blocks.length;
  }
  throw new Error(`LIVE DRIFT: ${label} entry ${index} is outside the four editorial context parts.`);
}

const COPY_FIELDS = ["miniTag", "card", "modal", "scentType", "dominantNotes", "tags", "whyChoose"];
const COPY_ARRAY_FIELDS = new Set(["dominantNotes", "tags"]);

function copyChangesBetween(baselineCopy = {}, approvedCopy = {}) {
  const changes = [];
  for (const field of COPY_FIELDS) {
    for (const lang of ["sr", "en"]) {
      const live = baselineCopy?.[field]?.[lang];
      const next = approvedCopy?.[field]?.[lang];
      if (stable(live) !== stable(next)) changes.push({ section: "Copy", field: `${field}.${lang}`, group: field, lang, live, next });
    }
  }
  return changes;
}

function patchCopyBlock(block, baselineCopy = {}, approvedCopy = {}) {
  let nextBlock = block;
  for (const field of COPY_FIELDS) {
    const beforeGroup = baselineCopy?.[field] || {};
    const afterGroup = approvedCopy?.[field] || {};
    if (stable(beforeGroup) === stable(afterGroup)) continue;
    const located = findChildObjectBlock(nextBlock, field);
    let child = located.block;
    for (const lang of ["sr", "en"]) {
      const before = beforeGroup?.[lang];
      const after = afterGroup?.[lang];
      if (stable(before) === stable(after)) continue;
      const range = locatePropertyValue(child, lang);
      const liveRaw = child.slice(range.start, range.end);
      if (COPY_ARRAY_FIELDS.has(field)) {
        child = child.slice(0, range.start) + patchStringArrayRaw(liveRaw, before, after, `copy.${field}.${lang}`) + child.slice(range.end);
      } else {
        const liveValue = String(parseJsLiteral(liveRaw) ?? "");
        if (liveValue !== String(before ?? "")) throw new Error(`LIVE DRIFT: copy.${field}.${lang} changed after preparation.`);
        child = child.slice(0, range.start) + JSON.stringify(String(after ?? "")) + child.slice(range.end);
      }
    }
    nextBlock = nextBlock.slice(0, located.start) + child + nextBlock.slice(located.end);
  }
  return nextBlock;
}

function renameNamedObjectKey(source, oldKey, newKey, label = "data object") {
  const before = String(oldKey || "");
  const after = String(newKey || "");
  if (!before || !after) throw new Error(`${label} rename requires non-empty names.`);
  if (before === after) return source;
  const oldRe = new RegExp(`(["'])${escapeRegex(before)}\\1(\\s*:\\s*\\{)`);
  const oldMatch = oldRe.exec(source);
  if (!oldMatch) throw new Error(`Could not locate ${before} in ${label}.`);
  const duplicateRe = new RegExp(`(["'])${escapeRegex(after)}\\1\\s*:\\s*\\{`);
  if (duplicateRe.test(source)) throw new Error(`${label} already contains ${after}; rename would create a duplicate key.`);
  const quote = oldMatch[1];
  const escaped = after.replace(/\\/g, "\\\\").replace(new RegExp(quote, "g"), `\\${quote}`);
  const replacement = `${quote}${escaped}${quote}${oldMatch[2]}`;
  return source.slice(0, oldMatch.index) + replacement + source.slice(oldMatch.index + oldMatch[0].length);
}

function discoveryChangesBetween(baselineDiscovery = {}, approvedDiscovery = {}) {
  const keys = Array.from(new Set([...Object.keys(baselineDiscovery || {}), ...Object.keys(approvedDiscovery || {})])).sort();
  return keys.filter((field) => stable(baselineDiscovery?.[field]) !== stable(approvedDiscovery?.[field])).map((field) => ({ section: "Discovery", field, live: Number(baselineDiscovery?.[field]), next: Number(approvedDiscovery?.[field]) }));
}

function patchDiscoveryBlock(block, baselineDiscovery = {}, approvedDiscovery = {}) {
  let nextBlock = block;
  for (const change of discoveryChangesBetween(baselineDiscovery, approvedDiscovery)) {
    if (!Number.isFinite(change.live) || !Number.isFinite(change.next)) throw new Error(`Discovery field ${change.field} must remain numeric.`);
    const range = locatePropertyValue(nextBlock, change.field);
    const liveValue = Number(parseJsLiteral(nextBlock.slice(range.start, range.end)));
    if (liveValue !== change.live) throw new Error(`LIVE DRIFT: discovery.${change.field} changed after preparation.`);
    nextBlock = nextBlock.slice(0, range.start) + String(change.next) + nextBlock.slice(range.end);
  }
  return nextBlock;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
  if (!SUPABASE_URL || !SUPABASE_KEY) return json(res, 500, { error: "Supabase server configuration is missing." });
  if (!GITHUB_TOKEN) return json(res, 500, { error: "GITHUB_TOKEN is not configured on the Control Center project." });
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) return json(res, 401, { error: "Missing admin session." });
    const userRes = await supabaseFetch("/auth/v1/user", token);
    if (!userRes.ok) return json(res, 401, { error: "Invalid admin session." });
    const user = await userRes.json();
    const adminRes = await supabaseFetch(`/rest/v1/admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=user_id&limit=1`, token);
    const admins = adminRes.ok ? await adminRes.json() : [];
    if (!admins.length) return json(res, 403, { error: "This account is not authorized for controlled apply." });

    const slug = String(req.body?.product_slug || "").trim();
    if (!slug) return json(res, 400, { error: "product_slug is required." });
    const draftRes = await supabaseFetch(`/rest/v1/product_drafts?product_slug=eq.${encodeURIComponent(slug)}&select=product_slug,payload,approved_payload,review_status,prepared_at,baseline_snapshot,apply_branch,apply_pr_number&limit=1`, token);
    if (!draftRes.ok) return json(res, 400, { error: "Could not load prepared draft." });
    const [draft] = await draftRes.json();
    if (!draft) return json(res, 404, { error: "Prepared draft not found." });
    if (draft.review_status !== "approved" || !draft.prepared_at) return json(res, 409, { error: "Draft must be APPROVED and READY TO APPLY first." });
    if (!draft.approved_payload) return json(res, 409, { error: "Approved snapshot is missing. Review and approve the product draft again." });
    if (stable(draft.payload) !== stable(draft.approved_payload)) return json(res, 409, { error: "Approved payload no longer matches the current product draft. Review and approve again." });
    const existingApply = Boolean(draft.apply_branch && draft.apply_pr_number);

    const approved = draft.approved_payload;
    const baseline = draft.baseline_snapshot;
    if (!baseline?.core || !approved?.core) return json(res, 409, { error: "Preparation baseline is incomplete." });
    const baselineCore = baseline.core;
    const approvedCore = approved.core;
    const supportedFields = ["category", "image", "rating", "ratingLabel", "badge", "season", "moods", "sizes"];
    const discountChange = { section: "Discount", field: "discount", live: valueForField("discount", baselineCore), next: valueForField("discount", approvedCore) };
    discountChange.changed = stable(discountChange.live) !== stable(discountChange.next);
    const identityChanges = ["name", "shortName"].map((field) => {
      const live = String(baselineCore?.[field] ?? "");
      const next = String(approvedCore?.[field] ?? "");
      return { section: "Identity", field, live, next, changed: live !== next };
    }).filter((item) => item.changed);
    if (identityChanges.some((c) => !c.next.trim())) return json(res, 409, { error: "Name and Short name cannot be empty." });

    const coreChanges = supportedFields.map((field) => {
      const live = valueForField(field, baselineCore);
      const next = valueForField(field, approvedCore);
      return { section: "Core", field, live, next, changed: stable(live) !== stable(next) };
    }).filter((item) => item.changed);
    const noteMapChanges = noteMapChangesBetween(baselineCore.noteMap || {}, approvedCore.noteMap || {});
    const recommendationChanges = recommendationsChangeBetween(baselineCore, approvedCore);
    const inspiredByChanges = inspiredByChangesBetween(baselineCore, approvedCore);
    const baselineWear = baseline.wear || {};
    const approvedWear = approved.wear || {};
    const wearChanges = contextChangesBetween("Wear", baselineWear, approvedWear);
    const baselineDoNotWear = baseline.doNotWear || {};
    const approvedDoNotWear = approved.doNotWear || {};
    const doNotWearChanges = contextChangesBetween("Do Not Wear", baselineDoNotWear, approvedDoNotWear);
    const baselineWhatToWear = baseline.whatToWear || {};
    const approvedWhatToWear = approved.whatToWear || {};
    const whatToWearChanges = contextChangesBetween("What To Wear", baselineWhatToWear, approvedWhatToWear);
    const copyChanges = copyChangesBetween(baseline.copy || {}, approved.copy || {});
    const discoveryChanges = discoveryChangesBetween(baseline.discovery || {}, approved.discovery || {});
    const changes = [...identityChanges, ...coreChanges, ...(discountChange.changed ? [discountChange] : []), ...inspiredByChanges, ...noteMapChanges, ...recommendationChanges, ...wearChanges, ...doNotWearChanges, ...whatToWearChanges, ...copyChanges, ...discoveryChanges];
    let mediaFiles;
    try {
      const { productMediaPlan } = await import("../lib/product-media-plan.mjs");
      mediaFiles=productMediaPlan(slug,approved.mediaStage);
    }
    catch(error){return json(res,409,{error:error.message});}
    if (!changes.length && !mediaFiles.length) return json(res, 409, { error: "No supported approved changes remain to apply." });

    const mainRef = await github(`/repos/${OWNER}/${REPO_NAME}/git/ref/heads/main`);
    const baseSha = mainRef.object.sha;
    const mediaEntries=[];
    if(mediaFiles.length){
      const stage=approved.mediaStage;
      const stageRef=await github(`/repos/${OWNER}/${REPO_NAME}/git/ref/heads/${encodeURIComponent(stage.branch)}`);
      const stageSha=stageRef?.object?.sha;
      if(!stageSha)throw new Error("Media staging branch is missing.");
      for(const path of mediaFiles){
        const file=await github(`/repos/${OWNER}/${REPO_NAME}/contents/${path}?ref=${stageSha}`);
        if(file.type!=="file"||!file.sha)throw new Error("Missing staged media: "+path);
        let current=null;
        try {current=await github(`/repos/${OWNER}/${REPO_NAME}/contents/${path}?ref=${baseSha}`);}
        catch(error){if(error.status!==404 && !/not found/i.test(error.message))throw error;}
        let baseline=null;
        try {baseline=await github(`/repos/${OWNER}/${REPO_NAME}/contents/${path}?ref=${stage.baseSha}`);}
        catch(error){if(error.status!==404 && !/not found/i.test(error.message))throw error;}
        if(current?.sha!==baseline?.sha && current?.sha!==file.sha) return json(res,409,{error:"LIVE DRIFT: media changed since staging: "+path});
        if(current?.sha!==file.sha){
          mediaEntries.push({path,mode:"100644",type:"blob",sha:file.sha});
          changes.push({section:"Media",field:path,live:current?.sha||"Not present",next:file.sha});
        }
      }
    }
    const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 12);
    const safeSlug = slug.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
    let branch = "";
    let existingPr = null;
    if (existingApply) {
      existingPr = await github(`/repos/${OWNER}/${REPO_NAME}/pulls/${draft.apply_pr_number}`);
      if (existingPr.state !== "open" || existingPr.head?.ref !== draft.apply_branch) {
        return json(res, 409, { error: "Existing preview PR is closed or no longer matches the stored apply branch. Return to draft and create a new preview." });
      }
      branch = draft.apply_branch;
    } else {
      branch = `cc-apply-${safeSlug}-${stamp}`;
    }

    // Prepare every changed source in memory. Do not push intermediate commits:
    // one Git ref update after all validations produces one Preview cycle.
    const stagedFiles = new Map();
    const stageFile = (filePath, nextSource) => {
      if (stagedFiles.has(filePath)) throw new Error(`Duplicate staged product path: ${filePath}`);
      stagedFiles.set(filePath, nextSource);
    };
    const changedFiles = [];

    if (identityChanges.length || coreChanges.length || discountChange.changed || inspiredByChanges.length || noteMapChanges.length || recommendationChanges.length) {
      const filePath = "playnice-site/src/data/products/index.js";
      const file = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${filePath}?ref=main`);
      const source = Buffer.from(file.content, "base64").toString("utf8");
      const located = findProductBlock(source, slug);
      let nextBlock = located.block;
      for (const change of identityChanges) nextBlock = patchProperty(nextBlock, change.field, change.live, change.next);
      for (const change of coreChanges) nextBlock = patchProperty(nextBlock, change.field, change.live, change.next);
      if (discountChange.changed) nextBlock = patchDiscount(nextBlock, discountChange.live, discountChange.next);
      if (inspiredByChanges.length) nextBlock = patchInspiredBy(nextBlock, baselineCore.inspiredBy || {}, approvedCore.inspiredBy || {});
      if (noteMapChanges.length) nextBlock = patchNoteMap(nextBlock, baselineCore.noteMap || {}, approvedCore.noteMap || {});
      if (recommendationChanges.length) nextBlock = patchRecommendations(nextBlock, baselineCore.recommendations, approvedCore.recommendations);
      const nextSource = source.slice(0, located.start) + nextBlock + source.slice(located.end);
      const summary = [
        ...identityChanges.map((c) => c.field),
        ...coreChanges.map((c) => c.field),
        ...(discountChange.changed ? ["discount"] : []),
        ...inspiredByChanges.map((c) => `inspiredBy.${c.field}`),
        ...noteMapChanges.map((c) => `noteMap.${c.field}`),
        ...recommendationChanges.map(() => "recommendations"),
      ].join(", ");
      stageFile(filePath, nextSource);
      changedFiles.push(filePath);
    }
    const oldProductName = String(baselineCore.name || "");
    const newProductName = String(approvedCore.name || oldProductName);
    const nameChanged = oldProductName !== newProductName;

    if (wearChanges.length || nameChanged) {
      const filePath = "playnice-site/src/data/products/productWearContext.js";
      const file = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${filePath}?ref=main`);
      const source = Buffer.from(file.content, "base64").toString("utf8");
      if (!oldProductName) throw new Error("Wear Context apply requires a stable product name.");
      const located = findNamedObjectBlock(source, oldProductName, "Wear Context");
      const nextBlock = wearChanges.length ? patchWearBlock(located.block, baselineWear, approvedWear, "Wear Context") : located.block;
      let nextSource = source.slice(0, located.start) + nextBlock + source.slice(located.end);
      if (nameChanged) nextSource = renameNamedObjectKey(nextSource, oldProductName, newProductName, "Wear Context");
      const summary = [...(nameChanged ? ["identity.name"] : []), ...wearChanges.map((c) => `wear.${c.field}`)].join(", ");
      stageFile(filePath, nextSource);
      changedFiles.push(filePath);
    }

    if (doNotWearChanges.length || whatToWearChanges.length) {
      if (!oldProductName) throw new Error("Editorial context apply requires a stable product name.");
      const contextIndex = await resolveEditorialContextIndex(oldProductName, baseline.editorialContextIndex);
      if (doNotWearChanges.length) {
        const filePath = await patchEditorialContext("productDoNotWearContext", "Do Not Wear", contextIndex, baselineDoNotWear, approvedDoNotWear, stageFile);
        changedFiles.push(filePath);
      }
      if (whatToWearChanges.length) {
        const filePath = await patchEditorialContext("productWhatToWearContext", "What To Wear", contextIndex, baselineWhatToWear, approvedWhatToWear, stageFile);
        changedFiles.push(filePath);
      }
    }

    if (copyChanges.length || nameChanged) {
      const filePath = "playnice-site/src/data/products/productCopy.js";
      const file = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${filePath}?ref=main`);
      const source = Buffer.from(file.content, "base64").toString("utf8");
      if (!oldProductName) throw new Error("Copy apply requires a stable product name.");
      const located = findNamedObjectBlock(source, oldProductName, "Product Copy");
      const nextBlock = copyChanges.length ? patchCopyBlock(located.block, baseline.copy || {}, approved.copy || {}) : located.block;
      let nextSource = source.slice(0, located.start) + nextBlock + source.slice(located.end);
      if (nameChanged) nextSource = renameNamedObjectKey(nextSource, oldProductName, newProductName, "Product Copy");
      const summary = [...(nameChanged ? ["identity.name"] : []), ...copyChanges.map((c) => `copy.${c.field}`)].join(", ");
      stageFile(filePath, nextSource);
      changedFiles.push(filePath);
    }
    if (discoveryChanges.length) {
      const filePath = "playnice-site/src/data/products/discoveryProfiles.js";
      const file = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${filePath}?ref=main`);
      const source = Buffer.from(file.content, "base64").toString("utf8");
      const located = findNamedObjectBlock(source, slug, "Discovery Profiles");
      const nextBlock = patchDiscoveryBlock(located.block, baseline.discovery || {}, approved.discovery || {});
      const nextSource = source.slice(0, located.start) + nextBlock + source.slice(located.end);
      const summary = discoveryChanges.map((c) => `discovery.${c.field}`).join(", ");
      stageFile(filePath, nextSource);
      changedFiles.push(filePath);
    }

    if ((!stagedFiles.size && !mediaEntries.length) || stagedFiles.size !== changedFiles.length) {
      return json(res, 409, { error: "Product apply produced an incomplete or empty staged file set." });
    }

    // Validate again immediately before publishing the branch ref. A concurrent
    // main update must never be silently overwritten by this prepared patch.
    const latestMain = await github(`/repos/${OWNER}/${REPO_NAME}/git/ref/heads/main`);
    if (latestMain.object.sha !== baseSha) {
      return json(res, 409, { error: "LIVE DRIFT: main changed during Product Apply. Prepare again before retrying." });
    }
    const baseCommit = await github(`/repos/${OWNER}/${REPO_NAME}/git/commits/${baseSha}`);
    const treeEntries = [...mediaEntries];
    changedFiles.push(...mediaEntries.map(entry=>entry.path));
    for (const [filePath, nextSource] of stagedFiles) {
      const blob = await github(`/repos/${OWNER}/${REPO_NAME}/git/blobs`, {
        method: "POST",
        body: JSON.stringify({ content: nextSource, encoding: "utf-8" }),
      });
      treeEntries.push({ path: filePath, mode: "100644", type: "blob", sha: blob.sha });
    }
    const tree = await github(`/repos/${OWNER}/${REPO_NAME}/git/trees`, {
      method: "POST",
      body: JSON.stringify({ base_tree: baseCommit.tree.sha, tree: treeEntries }),
    });
    const commit = await github(`/repos/${OWNER}/${REPO_NAME}/git/commits`, {
      method: "POST",
      body: JSON.stringify({
        message: `Control Center apply: ${slug} (${changes.length} approved changes, atomic)`,
        tree: tree.sha,
        parents: [baseSha],
      }),
    });
    if (existingApply) {
      await github(`/repos/${OWNER}/${REPO_NAME}/git/refs/heads/${encodeURIComponent(branch)}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: commit.sha, force: true }),
      });
    } else {
      await github(`/repos/${OWNER}/${REPO_NAME}/git/refs`, {
        method: "POST",
        body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha }),
      });
    }

    const changeLines = changes.map((c) => `- ${c.section} · ${String(c.field).toUpperCase()}: ${displayValue(c.live)} → ${displayValue(c.next)}`);
    let pr = existingPr;
    if (!existingApply) {
      pr = await github(`/repos/${OWNER}/${REPO_NAME}/pulls`, { method: "POST", body: JSON.stringify({ title: `Control Center: ${slug} · ${changes.length} approved change${changes.length === 1 ? "" : "s"}`, head: branch, base: "main", draft: true, body: ["Generated by PlayNice Control Center controlled apply v2.8.", "", `- Product: ${slug}`, ...changeLines, `- Files: ${changedFiles.join(", ")}`, "- Source: approved + prepared Supabase draft", "- Safety: editorial context index + payload drift guards", "- Safety: draft PR only; no automatic merge"].join("\n") }) });
    } else {
      pr = await github(`/repos/${OWNER}/${REPO_NAME}/pulls/${draft.apply_pr_number}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: `Control Center: ${slug} · ${changes.length} approved change${changes.length === 1 ? "" : "s"}`,
          body: ["Generated by PlayNice Control Center controlled apply v2.8.", "", `- Product: ${slug}`, ...changeLines, `- Files: ${changedFiles.join(", ")}`, "- Source: approved + prepared Supabase draft", "- Preview: refreshed existing branch/PR", "- Safety: editorial context index + payload drift guards", "- Safety: draft PR only; no automatic merge"].join("\n"),
        }),
      });
    }
    const now = new Date().toISOString();
    await supabaseFetch(`/rest/v1/product_drafts?product_slug=eq.${encodeURIComponent(slug)}`, token, { method: "PATCH", body: JSON.stringify({ apply_branch: branch, apply_pr_number: pr.number, apply_created_at: now, apply_created_by: user.id, preview_verified_at: null, preview_verified_by: null }) });
    await supabaseFetch("/rest/v1/draft_audit_log", token, { method: "POST", body: JSON.stringify({ product_slug: slug, actor_id: user.id, action: "apply_branch_created", details: { branch, pr_number: pr.number, pr_url: pr.html_url, base_sha: baseSha, version: "2.8", refreshed: existingApply, fields: changes.map((c) => `${c.section.toLowerCase().replace(/ /g, "_")}.${c.field}`), files: changedFiles } }) });
    return json(res, 200, { ok: true, existing: existingApply, refreshed: existingApply, branch, pr_number: pr.number, pr_url: pr.html_url, version: "2.8", fields: changes.map((c) => `${c.section.toLowerCase().replace(/ /g, "_")}.${c.field}`), files: changedFiles });
  } catch (error) {
    return json(res, 500, { error: error?.message || "Controlled apply failed." });
  }
}
