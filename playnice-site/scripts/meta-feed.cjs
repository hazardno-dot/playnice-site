// Deterministic fragrance-level feed. Unknown stock must never be advertised as available.
const HOST = "https://www.playniceshop.me";
const BRANDS = [
  "Acqua di Parma", "Arabiyat Prestige", "Essential Parfums", "French Avenue",
  "Goldfield & Banks", "Giorgio Armani", "Yves Saint Laurent", "Narciso Rodriguez",
  "Jean Paul Gaultier", "Parfums de Marly", "Matiere Premiere", "Matière Première",
  "Dolce & Gabbana", "Dolce&Gabbana", "Carolina Herrera", "Christian Dior",
  "Maison Alhambra", "Thomas Kosmala", "Swiss Arabian", "Paris Corner",
  "Calvin Klein", "Jimmy Choo", "Tom Ford", "Jil Sander", "My Geisha",
  "Afnan", "Armaf", "Haramain", "Khadlaj", "Lattafa", "Rayhaan", "BOSS",
  "Chopard", "Creed", "Gisada", "Givenchy", "Mancera", "Montblanc", "Rasasi",
  "Versace", "RiiFFS", "Valentino", "BVLGARI", "Prada", "Nishane",
  "Bujairami", "Xerjoff", "Mykonos", "Byredo", "Fragrance World"
];
const aliases = {"Dolce&Gabbana":"Dolce & Gabbana","Matiere Premiere":"Matière Première","Haramain":"Al Haramain"};
function brandFor(product, title) {
  if (typeof product.brand === "string" && product.brand.trim()) return product.brand.trim();
  if (/^Bleu de Chanel\b/i.test(title)) return "Chanel";
  if (/^L'Homme Idéal de Guerlain\b/i.test(title)) return "Guerlain";
  if (/^Terre d'Hermès\b/i.test(title)) return "Hermès";
  const brand = BRANDS.find(b => title.toLowerCase().startsWith(b.toLowerCase()+" "));
  if (!brand) throw new Error("Meta feed: unrecognized brand for "+product.slug);
  return aliases[brand] || brand;
}
function quote(value) { return '"' + String(value).replace(/"/g, '""') + '"'; }
const HEADERS = ["id","title","description","availability","condition","price","link","image_link","brand","product_type"];
function buildMetaFeed(products, availabilityById = {}) {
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
    // A verified stock map is required before this draft can be imported.
    const availability = availabilityById[id] === "in stock" ? "in stock" : "out of stock";
    return [id,title,title+" — originalni parfemski dekanti. Veličine: "+offers.map(o=>o.size).join(", ")+". Početna cijena za "+cheapest.size+". Ne prodaje se puna bočica.",availability,"new",cheapest.price.toFixed(2)+" EUR",HOST+"/product/"+slug,image.href,brandFor(product,title),product.category];
  });
  return [HEADERS.join(","),...rows.map(row=>row.map(quote).join(","))].join("\r\n")+"\r\n";
}
module.exports = {buildMetaFeed};
