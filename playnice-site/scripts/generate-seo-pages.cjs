#!/usr/bin/env node
/**
 * Builds discoverable, static HTML entrypoints for PDP routes from the
 * canonical product catalog. React replaces the fallback <main> at runtime.
 * No browser, paid service or external network access is required.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const BUILD = path.join(ROOT, "build");
const HOST = "https://www.playniceshop.me";
const source = fs.readFileSync(path.join(ROOT, "src/data/products/index.js"), "utf8");
const catalogSource = source.replace(/export\s+const\s+/g, "const ") + "\n;globalThis.__catalog = products;";
const sandbox = {};
vm.runInNewContext(catalogSource, sandbox, { timeout: 5000, filename: "products/index.js" });
const products = Array.from(sandbox.__catalog || []);
if (!products.length) throw new Error("SEO build: empty product catalog");

const escapeHtml = (value) => String(value ?? "").replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");
const xml = escapeHtml;
const slugs = new Set();
const htmlBase = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
const headMeta = (name, content, property = false) =>
  `<meta ${property ? "property" : "name"}="${name}" content="${escapeHtml(content)}"/>`;

function cleanBase(html) {
  const names = ["description", "robots", "twitter:card", "twitter:title", "twitter:description", "twitter:image"];
  const properties = ["og:type", "og:locale", "og:url", "og:title", "og:description", "og:image"];
  for (const name of names) {
    html = html.replace(new RegExp(`<meta\\b(?=[^>]*\\bname=["']${name}["'])[^>]*>`, "gi"), "");
  }
  for (const name of properties) {
    html = html.replace(new RegExp(`<meta\\b(?=[^>]*\\bproperty=["']${name}["'])[^>]*>`, "gi"), "");
  }
  return html.replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi, "");
}
// Style only server-rendered fallback content. React removes it on mount.
const fallbackStyle = `<style id="pn-seo-first-paint">
#root > .pn-seo-fallback{box-sizing:border-box;max-width:1120px;margin:0 auto;padding:28px 20px 40px;color:#e8dcc5;font-family:Arial,sans-serif;line-height:1.6}
#root > .pn-seo-fallback .pn-seo-brand{font-family:Georgia,serif;font-size:24px;letter-spacing:.16em;text-align:center;color:#d8bc83;padding:12px 0 22px;border-bottom:1px solid rgba(216,188,131,.24);margin:0 0 26px}
#root > .pn-seo-fallback h1{font-family:Georgia,serif;font-weight:500;font-size:clamp(26px,5vw,40px);line-height:1.2;color:#e8d3ad;margin:0 0 16px;text-align:center}
#root > .pn-seo-fallback p{max-width:760px;margin:0 auto 18px;color:#d3c9b7}
#root > .pn-seo-fallback a{color:#e8c994;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
#root > .pn-seo-fallback a:focus-visible{outline:2px solid #e8c994;outline-offset:3px}
#root > .pn-seo-fallback ul{list-style:none;padding:0;margin:24px 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#root > .pn-seo-fallback li{margin:0;padding:12px;border:1px solid rgba(216,188,131,.22);border-radius:12px;background:rgba(12,15,23,.78)}
#root > .pn-seo-fallback img{display:block;max-width:min(100%,420px);max-height:360px;width:auto;height:auto;object-fit:contain;margin:16px auto}
html:not([data-pn-sky="active"]):has(#root > .pn-seo-fallback),html:not([data-pn-sky="active"]):has(#root > .pn-seo-fallback) body{background:#10131c}
@media(min-width:769px){#root > .pn-seo-fallback{padding:36px 28px 48px}#root > .pn-seo-fallback ul{grid-template-columns:repeat(4,minmax(0,1fr))}}
</style>`;
const styleFallback = html => html.replace('<main lang="sr">','<main lang="sr" class="pn-seo-fallback"><div class="pn-seo-brand">PLAYNICE</div>');
const cleanTemplate = cleanBase(htmlBase).replace("</head>", () => fallbackStyle + "</head>");
// Reuse the browser SEO helpers in a build-only CommonJS sandbox.
function loadSeoModule(relativePath, injected = {}) {
  const input = fs.readFileSync(path.join(ROOT, relativePath), "utf8");
  const code = input.replace(/^import[^;]+;\s*/gm, "").replace(/export\s+const\s+/g, "const ").replace(/export\s*\{[^}]+\};?/g, "");
  return { code, injected };
}

const productContext = { products };
vm.runInNewContext([
  loadSeoModule("src/data/products/productCopy.js").code,
  loadSeoModule("src/data/products/brand.js").code,
  loadSeoModule("src/app/seo/productSeo.js").code,
  "globalThis.seo = { cleanSeoProductName, getSeoProductUrl, getSeoProductImage, getProductSeoTitle, getProductMetaDescription, getProductSeoDescription, getProductStructuredData };"
].join("\n"), productContext, { timeout: 5000 });
const productSeo = productContext.seo;
for (const product of products) {
  const slug = String(product.slug || "");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
    throw new Error(`SEO build: invalid or duplicate slug: ${slug}`);
  }
  slugs.add(slug);
  const name = String(product.name || "").replace(/\s+NEW\s*$/i, "").trim();
  if (!name || !product.image) throw new Error(`SEO build: missing product fields: ${slug}`);
  const url = `${HOST}/product/${slug}`;
  const image = product.image.startsWith("http") ? product.image : `${HOST}${product.image}`;
  const sizes = Object.entries(product.sizes || {}).filter(([, price]) => Number(price) > 0);
  if (!sizes.length) throw new Error(`SEO build: no prices for ${slug}`);
  const description = productSeo.getProductMetaDescription(product, "sr");
  const title = productSeo.getProductSeoTitle(product, "sr");
  const schema = productSeo.getProductStructuredData(product, "sr");
  // Existing React policy is not promoted into static HTML until separately verified.
  for (const offer of schema.offers) delete offer.hasMerchantReturnPolicy;
  if (schema.url !== url || schema.image[0] !== image || schema.offers.length !== sizes.length ||
      schema.offers.some(offer => !Number.isFinite(Number(offer.price)) || Number(offer.price) <= 0) ||
      !schema.brand?.name) throw new Error(`SEO build: inconsistent Product schema for ${slug}`);
  const ld = JSON.stringify(schema).replace(/</g, "\\u003c");
  const head = [
    headMeta("description", description), headMeta("robots", "index, follow"),
    `<link rel="canonical" href="${escapeHtml(url)}"/>`,
    headMeta("og:type", "product", true), headMeta("og:locale", "sr_ME", true),
    headMeta("og:url", url, true), headMeta("og:title", title, true),
    headMeta("og:description", description, true), headMeta("og:image", image, true),
    headMeta("twitter:card", "summary_large_image"),
    headMeta("twitter:title", title), headMeta("twitter:description", description),
    headMeta("twitter:image", image),
    `<script id="playnice-product-schema" type="application/ld+json">${ld}</script>`
  ].join("\n");
  const notes = ["top", "heart", "base"].map(level => {
    const items = product.noteMap?.[level] || [];
    return items.length ? `<p>${escapeHtml(level)}: ${escapeHtml(items.join(", "))}</p>` : "";
  }).join("");
  // Rendered immediately in server response; CRA replaces it once React mounts.
  const fallback = `<main lang="sr"><h1>${escapeHtml(name)}</h1><p>${escapeHtml(productSeo.getProductSeoDescription(product, "sr"))}</p><img src="${escapeHtml(image)}" alt="${escapeHtml(name)}"/><p>Veličine i cijene: ${escapeHtml(schema.offers.map((offer, i) => `${sizes[i][0]} — ${offer.price} €`).join(", "))}</p>${notes}<a href="/shop">Pogledajte sve parfeme</a></main>`;
  const html = cleanTemplate.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
    .replace("</head>", () => `${head}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${styleFallback(fallback)}</div>`);
  const outDir = path.join(BUILD, "product");
  fs.mkdirSync(outDir, { recursive: true });
  const canonicalMatches = html.match(/<link\b[^>]*rel="canonical"[^>]*>/gi) || [];
  const schemaMatches = html.match(/<script\b[^>]*id="playnice-product-schema"[^>]*>/gi) || [];
  if (canonicalMatches.length !== 1 || !canonicalMatches[0].includes(escapeHtml(url)) ||
      schemaMatches.length !== 1 || !html.includes(`<h1>${escapeHtml(name)}</h1>`)) {
    throw new Error(`SEO build: invalid HTML contract for ${slug}`);
  }
  fs.writeFileSync(path.join(outDir, `${slug}.html`), html);
}
const journalData = loadSeoModule("src/data/journal/index.js");
const slugModule = loadSeoModule("src/lib/journalSlug.js");
const journalModule = loadSeoModule("src/app/seo/journalSeo.js");
const appModule = loadSeoModule("src/app/seo/appSeo.js");
const journalContext = { SITE_BASE_URL: HOST };
vm.runInNewContext([journalData.code, slugModule.code, journalModule.code.replace(/const getJournalText\s*=/, "const getJournalSeoText =").replace(/\bgetJournalText\(/g, "getJournalSeoText("), appModule.code, "globalThis.seo = { journalArticles, getJournalArticleSlug, getJournalText, getJournalSeoTitle, getJournalSeoDescription, getJournalSeoImage, getJournalSeoUrl, getJournalStructuredData, getAppSeoMetadata };"].join("\n"), journalContext, { timeout: 5000 });
const seo = journalContext.seo;
const articles = Array.from(seo.journalArticles || []);
if (!articles.length) throw new Error("SEO build: empty journal");
const articleSlugs = new Set();
const articlePaths = articles.map(article => {
  const slug = seo.getJournalArticleSlug(article);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || articleSlugs.has(slug)) throw new Error(`SEO build: invalid journal slug ${slug}`);
  articleSlugs.add(slug);
  return `/journal/${slug}`;
});
const anchor = (href, label) => `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
const list = links => `<ul>${links.map(link => `<li>${link}</li>`).join("")}</ul>`;
const articleLinks = articles.map((article, index) => anchor(articlePaths[index], seo.getJournalText(article.title, "sr")));
const productLinks = products.map(product => anchor(`/product/${product.slug}`, String(product.name).replace(/\s+NEW\s*$/i, "").trim()));
function writeLanding(route, title, description, image, type, fallback, schema = null) {
  const url = HOST + route;
  const head = [headMeta("description", description), headMeta("robots", "index, follow"),
    `<link rel="canonical" href="${escapeHtml(url)}"/>`,
    headMeta("og:type", type, true), headMeta("og:locale", "sr_ME", true),
    headMeta("og:url", url, true), headMeta("og:title", title, true),
    headMeta("og:description", description, true), headMeta("og:image", image, true),
    headMeta("twitter:card", "summary_large_image"), headMeta("twitter:title", title),
    headMeta("twitter:description", description), headMeta("twitter:image", image),
    schema ? `<script id="playnice-journal-schema" type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>` : ""
  ].join("\n");
  const html = cleanTemplate.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
    .replace("</head>", () => `${head}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${styleFallback(fallback)}</div>`);
  const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*>/gi) || [];
  if (canonical.length !== 1 || !canonical[0].includes(escapeHtml(url)) || !html.includes(styleFallback(fallback))) throw new Error(`SEO build: invalid landing ${route}`);
  const filename = path.join(BUILD, route.slice(1) + ".html");
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, html);
}
const shop = seo.getAppSeoMetadata({view:"shop", lang:"sr", siteBaseUrl:HOST});
writeLanding("/shop", shop.title, shop.description, shop.imageUrl, "website",
  `<main lang="sr"><h1>PlayNice Collection</h1><p>${escapeHtml(shop.description)}</p>${list(productLinks)}${anchor("/journal","Le Journal")}</main>`);
const journalTitle = seo.getJournalSeoTitle(null, "sr");
const journalDescription = seo.getJournalSeoDescription(null, "sr");
writeLanding("/journal", journalTitle, journalDescription, seo.getJournalSeoImage(), "website",
  `<main lang="sr"><h1>Le Journal</h1><p>${escapeHtml(journalDescription)}</p>${list(articleLinks)}${anchor("/shop","PlayNice kolekcija")}</main>`);
for (const [index, article] of articles.entries()) {
  const title = seo.getJournalText(article.title, "sr");
  const description = seo.getJournalSeoDescription(article, "sr");
  const image = seo.getJournalSeoImage(article);
  const paragraphs = String(seo.getJournalText(article.content, "sr")).split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean);
  if (!title || !paragraphs.length) throw new Error(`SEO build: missing article content ${article.id}`);
  const related = (article.relatedProducts || []).map(slug => products.find(p=>p.slug===slug)).filter(Boolean).map(p=>anchor(`/product/${p.slug}`,p.name));
  const fallback = `<main lang="sr"><article><h1>${escapeHtml(title)}</h1><p>${escapeHtml(seo.getJournalText(article.excerpt,"sr"))}</p><img src="${escapeHtml(image)}" alt="${escapeHtml(title)}"/>${paragraphs.map(p=>`<p>${escapeHtml(p)}</p>`).join("")}${list(related)}</article>${anchor("/journal","Nazad na Le Journal")}</main>`;
  if (seo.getJournalSeoUrl(article) !== HOST + articlePaths[index]) throw new Error("SEO build: journal canonical mismatch");
  writeLanding(articlePaths[index], seo.getJournalSeoTitle(article,"sr"), description, image, "article", fallback, seo.getJournalStructuredData(article,"sr"));
}
const urls = ["/", "/shop", "/journal", ...products.map(p => `/product/${p.slug}`), ...articlePaths];
if (new Set(urls).size !== urls.length) throw new Error("SEO build: duplicate sitemap URL");
const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(p => `  <url><loc>${xml(HOST + p)}</loc></url>`), '</urlset>', ''].join("\n");
fs.writeFileSync(path.join(BUILD, "sitemap.xml"), sitemap);
console.log(`SEO Foundation: generated ${products.length} product HTML pages and ${articles.length} journal articles, 2 landing pages, ${urls.length} sitemap URLs`);
