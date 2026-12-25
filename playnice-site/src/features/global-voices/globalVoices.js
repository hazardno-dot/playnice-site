// Independent editorial selection. No entry implies endorsement or partnership.
export const globalVoices = [
  {
    "id": "daniel-rene",
    "name": "Daniel René",
    "initials": "DR",
    "focus": {
      "en": "Music, fragrance and creative expression",
      "sr": "Muzika, parfemi i kreativno izražavanje"
    },
    "url": "https://linktr.ee/danielrenemusic"
  },
  {
    "id": "eau-derica",
    "name": "Eau D’ Erica",
    "initials": "EE",
    "focus": {
      "en": "Fragrance reviews and luxury perfumery",
      "sr": "Recenzije parfema i luksuzna parfimerija"
    },
    "url": "https://www.youtube.com/channel/UCzi8yTLv2_lF22VqwfteRLA"
  },
  {
    "id": "visionary-fragrances",
    "name": "Visionary Fragrances",
    "initials": "VF",
    "focus": {
      "en": "Fragrance reviews and collection building",
      "sr": "Recenzije parfema i izgradnja kolekcije"
    },
    "url": "https://www.youtube.com/channel/UC48Dfj7aBwggC21qD0YGreg"
  },
  {
    "id": "noel-deyzel",
    "name": "Noel Deyzel",
    "initials": "ND",
    "focus": {
      "en": "Fragrance discovery and recommendations",
      "sr": "Otkrivanje parfema i preporuke"
    },
    "url": "https://www.youtube.com/@noeldeyzelfragrances"
  },
  {
    "id": "hamza-saab",
    "name": "Hamza Saab",
    "initials": "HS",
    "focus": {
      "en": "Fragrance comparisons and reactions",
      "sr": "Poređenja parfema i reakcije"
    },
    "url": "https://www.youtube.com/channel/UCmCiNRRSXNR38_i3l6HqW0Q"
  },
  {
    "id": "ag-fragrances",
    "name": "AG Fragrances",
    "initials": "AG",
    "focus": {
      "en": "Fragrance reviews and Arabian perfumery",
      "sr": "Recenzije parfema i arapska parfimerija"
    },
    "url": "https://www.youtube.com/channel/UCNrJ8eqhHZAlTEENgGEUx7g"
  },
  {
    "id": "the-tanya-sway",
    "name": "The Tanya Sway",
    "initials": "TS",
    "focus": {
      "en": "Fragrance, fashion and beauty",
      "sr": "Parfemi, moda i lepota"
    },
    "url": "https://linktr.ee/tanyasway"
  },
  {
    "id": "gents-scents",
    "name": "Gents Scents",
    "initials": "GS",
    "focus": {
      "en": "Designer, niche and Arabian fragrances",
      "sr": "Dizajnerski, niche i arapski parfemi"
    },
    "url": "https://www.youtube.com/gentsscents"
  },
  {
    "id": "curlyfragrance",
    "name": "CurlyFragrance",
    "initials": "CF",
    "focus": {
      "en": "Men’s fragrances, oriental scents and oud",
      "sr": "Muški parfemi, orijentalni mirisi i oud"
    },
    "url": "https://www.youtube.com/channel/UCcwPIKNTMO5S-Vd7z-RrIhg"
  }
].map(creator => ({ ...creator, relationship: "independent", photoPermission: false }));
