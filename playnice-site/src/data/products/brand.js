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
  "Bujairami", "Xerjoff", "Mykonos", "Byredo", "Fragrance World",
  "Etat Libre d\'Orange"
];
const aliases = {"Dolce&Gabbana":"Dolce & Gabbana","Matiere Premiere":"Matière Première","Haramain":"Al Haramain"};
export const brandFor = (product, title) => {
  if (typeof product.brand === "string" && product.brand.trim()) return product.brand.trim();
  if (/^Bleu de Chanel\b/i.test(title)) return "Chanel";
  if (/^L'Homme Idéal de Guerlain\b/i.test(title)) return "Guerlain";
  if (/^Terre d'Hermès\b/i.test(title)) return "Hermès";
  const brand = BRANDS.find(b => title.toLowerCase().startsWith(b.toLowerCase()+" "));
  if (brand) return aliases[brand] || brand;

  // Control Center provides both a full product name and a short perfume name.
  // When a new house is missing from the legacy list, derive its brand only
  // if the short name follows an unambiguous, non-empty leading house name.
  const shortName = typeof product.shortName === "string" ? product.shortName.trim() : "";
  if (shortName.length >= 3 && !/^(?:edp|edt|parfum|extrait)$/i.test(shortName)) {
    const fullTitle = String(title || "").trim();
    const position = fullTitle.toLocaleLowerCase().indexOf(shortName.toLocaleLowerCase());
    if (position > 0 && fullTitle[position - 1] === " ") {
      const derived = fullTitle.slice(0, position).trim();
      if (derived.length >= 2 && /[a-zA-ZÀ-ž]/.test(derived)) return derived;
    }
  }
  throw new Error("Meta feed: unrecognized brand for "+product.slug);
};
