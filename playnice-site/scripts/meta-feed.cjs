// Business rule: the active storefront catalog contains only purchasable fragrances.
const HOST = "https://www.playniceshop.me";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const brandSource = fs.readFileSync(path.join(__dirname, "../src/data/products/brand.js"), "utf8");
const brandContext = {};
vm.runInNewContext(brandSource.replace(/export\s+const\s+/g, "const ") + "\n;globalThis.brandFor = brandFor;", brandContext, { timeout: 5000 });
const { brandFor } = brandContext;
function quote(value) { return '"' + String(value).replace(/"/g, '""') + '"'; }
const HEADERS = ["id","title","description","availability","condition","price","link","image_link","brand","product_type"];
function buildMetaFeed(products) {
  if (!Array.isArray(products) || !products.length) throw new Error("Meta feed: empty catalog");
  const ids = new Set(), slugs = new Set();
  const rows = products.map(product => {
    const id = String(product.id ?? "");
    const slug = String(product.slug ?? "");
    if (!/^[1-9]\d*$/.test(id) || ids.has(id)) throw new Error("Meta feed: invalid or duplicate ID "+id);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) throw new Error("Meta feed: invalid or duplicate slug "+slug);
    ids.add(id); slugs.add(slug);
    const title = String(product.name ?? "").replace(/\s+NEW\s*$/i,"").trim();
    if (!title || !product.image || !product.category) throw new Error("Meta feed: missing product fields "+slug);
    const offers = Object.entries(product.sizes || {}).map(([size, raw]) => {
      const ml = Number(String(size).replace(/ml$/i,""));
      const price = Number(raw);
      if (!/^\d+(?:\.\d+)?ml$/i.test(size) || !Number.isFinite(ml) || ml<=0 || !Number.isFinite(price) || price<=0)
        throw new Error("Meta feed: invalid offer "+slug);
      const percent = product.discount?.size === size ? Number(product.discount.percent) : 0;
      if (!Number.isFinite(percent) || percent<0 || percent>=100) throw new Error("Meta feed: invalid discount "+slug);
      return {size, price: Number((price*(1-percent/100)).toFixed(2))};
    });
    if (!offers.length || offers.some(o=>o.price<=0)) throw new Error("Meta feed: missing valid prices "+slug);
    const cheapest = offers.reduce((a,b)=>a.price<=b.price?a:b);
    const image = new URL(product.image, HOST);
    if (image.protocol !== "https:" || image.origin !== HOST) throw new Error("Meta feed: invalid image URL "+slug);
    // Catalog membership is the availability authority, independent of inventory.
    const availability = "in stock";
    return [id,title,title+" — originalni parfemski dekanti. Veličine: "+offers.map(o=>o.size).join(", ")+". Početna cijena za "+cheapest.size+". Ne prodaje se puna bočica.",availability,"new",cheapest.price.toFixed(2)+" EUR",HOST+"/product/"+slug,image.href,brandFor(product,title),product.category];
  });
  return [HEADERS.join(","),...rows.map(row=>row.map(quote).join(","))].join("\r\n")+"\r\n";
}
module.exports = {buildMetaFeed};
