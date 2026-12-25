// Independent editorial directory. No entry implies endorsement or partnership.
export const globalVoices = [
  { id: "gents-scents", name: "Gents Scents", initials: "GS", focus: { en: "Designer, niche and Arabian fragrances", sr: "Dizajnerski, niche i arapski parfemi" }, url: "https://www.youtube.com/gentsscents" },
  { id: "jeremy-fragrance", name: "Jeremy Fragrance", initials: "JF", focus: { en: "Fragrance discovery and recommendations", sr: "Otkrivanje parfema i preporuke" }, url: "https://www.jeremyfragrance.com/" },
  { id: "jus-de-rose", name: "Jus de Rose", initials: "JR", focus: { en: "Fragrance discovery and niche perfumery", sr: "Otkrivanje parfema i niche parfimerija" }, url: "https://jusderose.com/" },
  { id: "persolaise", name: "Persolaise", initials: "P", focus: { en: "Perfume criticism and fragrance culture", sr: "Parfemska kritika i kultura mirisa" }, url: "https://persolaise.com/" },
  { id: "soki-london", name: "Soki London", initials: "SL", focus: { en: "Fragrance reviews and discovery", sr: "Recenzije i otkrivanje parfema" }, url: "https://sokilondon.com/" },
  { id: "the-perfume-guy", name: "The Perfume Guy", initials: "PG", focus: { en: "Niche and independent perfumery", sr: "Niche i nezavisna parfimerija" }, url: "https://theperfumeguy.net/" },
].map(creator => ({ ...creator, relationship: "independent", photoPermission: false }));
