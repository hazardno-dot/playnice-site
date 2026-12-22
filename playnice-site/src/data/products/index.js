/* =========================================
   STATIC LABELS / PRODUCTS
========================================= */
export const categoryLabels = {
  Arabian: { en: "Arabian", sr: "Arapski" },
  Designer: { en: "Designer", sr: "Dizajner" },
  Niche: { en: "Niche", sr: "Niche" }
};

export const products = [
    {
    id: 1,
    slug: "afnan-9am",
    name: "Afnan 9 AM Eau de Parfum",
    shortName: "9 AM",
    category: "Arabian",
    image: "/products/afnan-9am.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "FRESH DROP",
    rating: 7.8,
    ratingLabel: "Well Loved",
    season: "all",
    moods: ["clean", "casual", "signature"],
    recommendations: [
      "rasasi-hawas-ice",
      "lattafa-maahir-legacy",
      "french-avenue-ravine-ice"
    ],
    inspiredBy: {
      name: "Maison Francis Kurkdjian Aqua Vitae Forte",
      short: "Aqua Vitae Forte DNA"
    },
    noteMap: {
      top: ["mandarin", "cedrat", "cardamom"],
      heart: ["lavender", "orange-blossom", "rose"],
      base: ["cedarwood", "moss", "patchouli"]
    }
  },
  {
    id: 2,
    slug: "afnan-9pm-rebel",
    name: "Afnan 9 PM Rebel Eau de Parfum",
    shortName: "9 PM Rebel",
    category: "Arabian",
    image: "/products/9pm.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "TRENDING",
    rating: 8.6,
    ratingLabel: "Audience Favorite",
    season: "winter",
    moods: ["date", "rich", "signature"],
    recommendations: [
      "afnan-supremacy-collectors-edition",
      "armaf-club-de-nuit-intense",
      "lattafa-khamrah-qahwa"
    ],
    inspiredBy: {
      name: "Creed Aventus and Maison Francis Kurkdjian Baccarat Rouge 540",
      short: "Aventus / BR540 DNA"
    },
    noteMap: {
      top: ["mandarin", "pineapple", "green-apple"],
      heart: ["cedarwood", "oakmoss", "vanilla"],
      base: ["caramel", "dry-woods", "ambergris"]
    }
  },
  {
    id: 3,
    slug: "afnan-supremacy-collectors-edition",
    name: "Afnan Supremacy Collector's Edition Pour Homme Eau de Parfum",
    modalName: "Afnan Supremacy Collector's Edition EDP",
    cardName: "Afnan Supremacy Collector's Edition EDP",
    shortName: "Supremacy Collector's",
    category: "Arabian",
    image: "/products/afnan-supremacy.png",
    sizes: { "5ml": 6, "10ml": 11, "20ml": 20 },
    badge: "BESTSELLER",
    rating: 8.1,
    ratingLabel: "Audience Favorite",
    season: "all",
    moods: ["signature", "rich", "date"],
    recommendations: [
      "armaf-club-de-nuit-intense",
      "armaf-club-de-nuit-precieux-i",
      "creed-aventus-cologne"
    ],
    inspiredBy: {
      name: "Creed Absolu Aventus",
      short: "Absolu Aventus DNA"
    },
    noteMap: {
      top: ["pineapple", "bergamot", "apple"],
      heart: ["orange-blossom", "birch", "amber"],
      base: ["oakmoss", "musk", "ambergris"]
    }
  },
  {
    id: 4,
    slug: "afnan-turathi-blue",
    name: "Afnan Turathi Blue Homme Eau de Parfum",
    shortName: "Turathi Blue",
    category: "Arabian",
    image: "/products/afnan-turathi-blue.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "TRENDING",
    rating: 8.9,
    ratingLabel: "Audience Favorite",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "bleu-de-chanel-edp",
      "khadlaj-onyx-silver",
      "essential-parfums-nice-bergamote"
    ],
    inspiredBy: {
      name: "Bvlgari Tygar",
      short: "Tygar DNA"
    },
    noteMap: {
      top: ["bergamot", "mandarin"],
      heart: ["amber", "woody-notes"],
      base: ["musk", "patchouli", "fresh-spices"]
    }
  },
  {
    id: 5,
    slug: "arabiyat-prestige-marwa",
    name: "Arabiyat Prestige Marwa Eau de Parfum",
    shortName: "Prestige Marwa",
    category: "Arabian",
    image: "/products/marwa.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "CROWD FAVORITE",
    rating: 8.0,
    ratingLabel: "Audience Favorite",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "khadlaj-island-dreams",
      "mawj-moscow-mule",
      "khadlaj-shiyaaka-snow-edp"
    ],
    inspiredBy: {
      name: "Louis Vuitton Imagination",
      short: "Imagination DNA"
    },
    noteMap: {
      top: ["bergamot", "petitgrain", "ginger"],
      heart: ["geranium", "black-tea", "incense"],
      base: ["guaiac-wood", "ambroxan", "musk"]
    }
  },
  {
    id: 6,
    slug: "armaf-club-de-nuit-bling",
    name: "Armaf Club de Nuit Bling Eau de Parfum",
    shortName: "CDN Bling",
    category: "Arabian",
    image: "/products/Bling.png",
    sizes: { "5ml": 7, "10ml": 12.5, "20ml": 24 },
    badge: "ARABIAN GEM",
    rating: 7.7,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["date", "rich", "signature"],
    recommendations: [
      "ysl-myslf-edp",
      "gisada-ambassador-men",
      "armaf-club-de-nuit-sillage"
    ],
    inspiredBy: {
      name: "Original Armaf creation",
      short: "Fruity Floral DNA"
    },
    noteMap: {
      top: ["citruses"],
      heart: ["flower-prism", "stardust"],
      base: ["vanilla", "velvet-wood"]
    }
  },
  {
    id: 7,
    slug: "armaf-club-de-nuit-intense",
    name: "Armaf Club de Nuit Intense Man Eau de Toilette",
    shortName: "CDN Intense Man",
    category: "Arabian",
    image: "/products/armaf-cdn-intense.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "BESTSELLER",
    rating: 8.8,
    ratingLabel: "Audience Favorite",
    season: "all",
    moods: ["signature", "date", "rich"],
    recommendations: [
      "creed-aventus-cologne",
      "afnan-supremacy-collectors-edition",
      "armaf-club-de-nuit-precieux-i"
    ],
    inspiredBy: {
      name: "Creed Aventus",
      short: "Aventus DNA"
    },
    noteMap: {
      top: ["lemon", "pineapple", "bergamot"],
      heart: ["rose", "birch", "jasmine"],
      base: ["musk", "ambergris", "patchouli"]
    }
  },
  {
    id: 8,
    slug: "armaf-club-de-nuit-sillage",
    name: "Armaf Club de Nuit Sillage Eau de Parfum",
    shortName: "CDN Sillage",
    category: "Arabian",
    image: "/products/CDN-Sillage.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "FRESH DROP",
    rating: 8.0,
    ratingLabel: "Audience Favorite",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "acqua-di-parma-colonia-essenza",
      "bois-imperial-essential-parfums",
      "armaf-club-de-nuit-bling"
    ],
    inspiredBy: {
      name: "Creed Silver Mountain Water",
      short: "Silver Mountain Water DNA"
    },
    noteMap: {
      top: ["bergamot", "lemon", "lime"],
      heart: ["jasmine", "iris", "rose"],
      base: ["sandalwood", "musk", "ambroxan"]
    }
  },
  {
    id: 9,
    slug: "french-avenue-vulcan-sable",
    name: "French Avenue Vulcan Sable Eau de Parfum",
    shortName: "Vulcan Sable",
    category: "Arabian",
    image: "/products/Vulcan-Sable.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "HIDDEN GEM",
    rating: 7.9,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "tom-ford-noir-extreme",
      "lattafa-musamam-black-intense",
      "lattafa-khamrah-qahwa"
    ],
    inspiredBy: {
      name: "Stéphane Humbert Lucas 777 Sand Dance",
      short: "Sand Dance DNA"
    },
    noteMap: {
      top: ["whiskey", "coriander", "mandarin"],
      heart: ["sandalwood", "cashmeran"],
      base: ["tonka-bean", "benzoin", "vanilla"]
    }
  },
  {
    id: 10,
    slug: "haramain-signature-blue",
    name: "Haramain Signature Blue Eau de Parfum",
    shortName: "Signature Blue",
    category: "Arabian",
    image: "/products/Haramain-Signature-Blue.png",
    sizes: { "5ml": 3, "10ml": 5, "20ml": 10 },
    badge: "STAFF PICK",
    rating: 7.4,
    ratingLabel: "Popular Pick",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "bleu-de-chanel-edp",
      "rayhaan-nocturno-elixir",
      "lattafa-fakhar-black"
    ],
    inspiredBy: {
      name: "Bleu de Chanel Eau de Toilette",
      short: "Bleu de Chanel EDT DNA"
    },
    noteMap: {
      top: ["lemon", "bergamot", "grapefruit"],
      heart: ["geranium"],
      base: ["cedarwood", "vetiver", "patchouli"]
    }
  },
    {
    id: 11,
    slug: "khadlaj-island-dreams",
    name: "Khadlaj Island Dreams Extrait de Parfum",
    shortName: "Island Dreams",
    category: "Arabian",
    image: "/products/island.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "SUMMER HIT",
    rating: 8.7,
    ratingLabel: "Audience Favorite",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "arabiyat-prestige-marwa",
      "french-avenue-pinnace-oryn",
      "khadlaj-shiyaaka-snow-edp"
    ],
    inspiredBy: {
      name: "Louis Vuitton Symphony",
      short: "Symphony DNA"
    },
    noteMap: {
      top: ["bergamot", "ginger"],
      heart: ["grapefruit"],
      base: ["ambroxan", "musk"]
    }
  },
  {
    id: 12,
    slug: "lattafa-asad-elixir",
    name: "Lattafa Asad Elixir Eau de Parfum",
    shortName: "Asad Elixir",
    category: "Arabian",
    image: "/products/Lattafa-Asad-Elixir.png",
    sizes: { "5ml": 4.5, "10ml": 8, "20ml": 15 },
    badge: "SIGNATURE",
    rating: 8.4,
    ratingLabel: "Audience Favorite",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "boss-the-scent-elixir",
      "tom-ford-noir-extreme",
      "rayhaan-crimson"
    ],
    inspiredBy: {
      name: "BOSS Bottled Absolu Parfum Intense",
      short: "Bottled Absolu DNA"
    },
    noteMap: {
      top: ["pink-pepper", "saffron", "grapefruit"],
      heart: ["tobacco", "cedarwood", "vanilla"],
      base: ["patchouli", "olibanum", "cashmeran"]
    }
  },
  {
    id: 13,
    slug: "lattafa-fakhar-black",
    name: "Lattafa Fakhar Black Eau de Parfum",
    shortName: "Fakhar Black",
    category: "Arabian",
    image: "/products/Lattafa-Fakhar-Black.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "CROWD FAVORITE",
    rating: 8.0,
    ratingLabel: "Audience Favorite",
    season: "all",
    moods: ["clean", "signature", "date"],
    recommendations: [
      "bleu-de-chanel-edp",
      "rayhaan-nocturno-elixir",
      "rasasi-hawas-ice"
    ],
    inspiredBy: {
      name: "Yves Saint Laurent Y Eau de Parfum",
      short: "Y Eau de Parfum DNA"
    },
    noteMap: {
      top: ["apple", "bergamot", "ginger"],
      heart: ["lavender", "sage", "juniper-berries"],
      base: ["tonka-bean", "cedarwood", "amberwood"]
    }
  },
  {
    id: 14,
    slug: "lattafa-khamrah-qahwa",
    name: "Lattafa Khamrah Qahwa Eau de Parfum",
    shortName: "Khamrah Qahwa",
    category: "Arabian",
    image: "/products/Lattafa-Khamrah-Qahwa.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "ARABIAN GEM",
    rating: 9.0,
    ratingLabel: "Top Rated",
    season: "winter",
    moods: ["rich", "date", "soft"],
    recommendations: [
      "afnan-9pm-night-out",
      "tom-ford-noir-extreme",
      "swiss-arabian-tobacco-01"
    ],
    inspiredBy: {
      name: "Original Lattafa creation",
      short: "Coffee Gourmand DNA"
    },
    noteMap: {
      top: ["ginger", "cinnamon", "cardamom"],
      heart: ["praline", "candied-fruits", "white-flowers"],
      base: ["coffee-arabica", "tonka-bean", "musk"]
    }
  },
  {
    id: 15,
    slug: "lattafa-musamam-black-intense",
    name: "Lattafa Musamam Black Intense Eau de Parfum",
    shortName: "Musamam Black Intense",
    category: "Arabian",
    image: "/products/Lattafa-Musamam-Black-Intense.png",
    sizes: { "5ml": 6, "10ml": 11, "20ml": 20 },
    badge: "ARABIAN GEM",
    rating: 7.8,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "french-avenue-vulcan-sable",
      "arabiyat-prestige-fahad-gaze",
      "lattafa-asad-elixir"
    ],
    inspiredBy: {
      name: "Original Lattafa creation",
      short: "Spicy Woody DNA"
    },
    noteMap: {
      top: ["lavender", "nutmeg", "bergamot"],
      heart: ["geranium", "rosyfolia", "mahonial"],
      base: ["maple-wood", "cocoapulse", "ambrofix"]
    }
  },
  {
    id: 16,
    slug: "lattafa-qaed-al-fursan-untamed",
    name: "Lattafa Qaed Al Fursan Untamed Eau de Parfum",
    shortName: "Qaed Al Fursan Untamed",
    category: "Arabian",
    image: "/products/Lattafa-Qaed-Al-Fursan-Untamed.png",
    sizes: { "5ml": 3.5, "10ml": 6, "20ml": 12 },
    badge: "SIGNATURE",
    rating: 7.5,
    ratingLabel: "Well Loved",
    season: "all",
    moods: ["signature", "date", "rich"],
    recommendations: [
      "valentino-uomo-born-in-roma-coral-fantasy",
      "afnan-9pm-rebel",
      "rayhaan-crimson"
    ],
    inspiredBy: {
      name: "Versace Eros Najim Parfum",
      short: "Eros Najim DNA"
    },
    noteMap: {
      top: ["nutmeg", "cardamom", "mandarin"],
      heart: ["lavender", "clary-sage", "caramel"],
      base: ["cedarwood", "olibanum", "labdanum"]
    }
  },
  {
    id: 17,
    slug: "emir-trillium",
    name: "Paris Corner Emir Trillium Eau de Parfum",
    shortName: "Emir Trillium",
    category: "Arabian",
    image: "/products/Emir-Trillium.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "SUMMER HIT",
    rating: 7.6,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "emir-voux-zingy",
      "creed-aventus-cologne",
      "acqua-di-parma-colonia-essenza"
    ],
    inspiredBy: {
      name: "Roja Parfums Elysium Pour Homme Parfum Cologne",
      short: "Elysium DNA"
    },
    noteMap: {
      top: ["grapefruit", "bergamot", "thyme"],
      heart: ["vetiver", "juniper-berries", "black-currant"],
      base: ["ambergris", "leather", "vanilla"]
    }
  },
  {
    id: 18,
    slug: "emir-voux-elegante",
    name: "Paris Corner Emir Voux Elegante Eau de Parfum",
    shortName: "Voux Elegante",
    category: "Arabian",
    image: "/products/Emir-Voux-Elegante.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "CROWD FAVORITE",
    rating: 7.7,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "swiss-arabian-tobacco-01",
      "tom-ford-noir-extreme",
      "givenchy-gentleman-reserve-privee"
    ],
    inspiredBy: {
      name: "Xerjoff Naxos",
      short: "Naxos DNA"
    },
    noteMap: {
      top: ["lavender", "bergamot"],
      heart: ["honey", "cashmeran", "cinnamon"],
      base: ["tobacco", "tonka-bean", "vanilla"]
    }
  },
  {
    id: 19,
    slug: "ministry-of-oud-oud-satin",
    name: "Paris Corner Ministry of Oud Oud Satin Extrait de Parfum",
    modalName: "Paris Corner Oud Satin Extrait de Parfum",
    shortName: "Oud Satin",
    category: "Arabian",
    image: "/products/Ministry-of-Oud-Oud-Satin.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "HIDDEN GEM",
    rating: 8.1,
    ratingLabel: "Audience Favorite",
    season: "winter",
    moods: ["rich", "date", "soft"],
    recommendations: [
      "narciso-rodriguez-poudree",
      "ysl-black-opium-le-parfum",
      "chopard-oud-malaki"
    ],
    inspiredBy: {
      name: "Maison Francis Kurkdjian Oud Satin Mood Eau de Parfum",
      short: "Oud Satin Mood DNA"
    },
    noteMap: {
      top: ["oud", "rose"],
      heart: ["benzoin", "rose"],
      base: ["violet", "vanilla"]
    }
  },
  {
    id: 20,
    slug: "north-stag-expressions-ii-deux",
    name: "Paris Corner North Stag Expressions II Deux Extrait de Parfum",
    modalName: "Paris Corner North Stag II Deux Extrait",
    cardName: "Paris Corner North Stag II Deux Extrait",
    shortName: "North Stag II Deux",
    category: "Arabian",
    image: "/products/II-DEUX.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "ARABIAN GEM",
    rating: 7.9,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "valentino-uomo-born-in-roma-coral-fantasy",
      "boss-the-scent-le-parfum",
      "afnan-9pm-night-out"
    ],
    inspiredBy: {
      name: "Parfums de Marly Layton",
      short: "Layton DNA"
    },
    noteMap: {
      top: ["apple", "lavender", "bergamot"],
      heart: ["geranium", "violet", "jasmine"],
      base: ["vanilla", "cardamom", "sandalwood"]
    }
  },
    {
    id: 21,
    slug: "rayhaan-aquatica",
    name: "Rayhaan Aquatica Eau de Parfum",
    shortName: "Aquatica",
    category: "Arabian",
    image: "/products/Rayhaan-AQUTICA.png",
    sizes: { "5ml": 4.5, "10ml": 8, "20ml": 15 },
    badge: "CROWD FAVORITE",
    rating: 7.8,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean", "summer", "soft"],
    recommendations: [
      "jean-paul-gaultier-le-beau-edt",
      "rayhaan-pacific-aura",
      "khadlaj-island-dreams"
    ],
    inspiredBy: {
      name: "Creed Virgin Island Water",
      short: "Virgin Island Water DNA"
    },
    noteMap: {
      top: ["coconut", "lime", "bergamot", "mandarin"],
      heart: ["ginger", "ylang-ylang", "jasmine", "hibiscus"],
      base: ["white-rum", "sugar-cane", "musk"]
    }
  },
  {
    id: 22,
    slug: "rayhaan-pacific-aura",
    name: "Rayhaan Pacific Aura Eau de Parfum",
    shortName: "Pacific Aura",
    category: "Arabian",
    image: "/products/Rayhaan-Pacific-Aura.png",
    sizes: { "5ml": 4.5, "10ml": 8, "20ml": 15 },
    badge: "SUMMER HIT",
    rating: 7.9,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean", "summer", "soft"],
    recommendations: [
      "french-avenue-safari-breeze",
      "rasasi-hawas-ice",
      "acqua-di-parma-fico-di-amalfi"
    ],
    inspiredBy: {
      name: "Louis Vuitton Pacific Chill",
      short: "Pacific Chill DNA"
    },
    noteMap: {
      top: ["citron", "mint", "orange", "black-currant", "coriander"],
      heart: ["apricot", "basil", "carrot-seeds", "may-rose"],
      base: ["fig", "dates", "ambrette"]
    }
  },
  {
    id: 23,
    slug: "swiss-arabian-tobacco-01",
    name: "Swiss Arabian Tobacco 01 Extrait de Parfum",
    shortName: "Tobacco 01",
    category: "Arabian",
    image: "/products/Swiss-Arabian-Tobacco01.png",
    sizes: { "2ml": 5, "5ml": 12, "10ml": 21.5 },
    badge: "TOP RATED",
    rating: 8.5,
    ratingLabel: "Audience Favorite",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "emir-voux-elegante",
      "chopard-oud-malaki",
      "tom-ford-noir-extreme"
    ],
    inspiredBy: {
      name: "Original Swiss Arabian creation",
      short: "Sweet Spicy Tobacco DNA"
    },
    noteMap: {
      top: ["plum", "apple", "cumin", "pink-pepper", "licorice"],
      heart: ["labdanum", "amber", "ylang-ylang", "patchouli"],
      base: ["cashmere", "honey", "vanilla", "sandalwood", "tobacco"]
    }
  },
  {
    id: 24,
    slug: "acqua-di-parma-fico-di-amalfi",
    name: "Acqua di Parma Blu Mediterraneo Fico di Amalfi Eau de Toilette",
    modalName: "Acqua di Parma Fico di Amalfi EDT",
    shortName: "Fico di Amalfi",
    category: "Niche",
    image: "/products/AdP-Fico.png",
    sizes: { "2ml": 5, "5ml": 11, "10ml": 20 },
    badge: "BESTSELLER",
    rating: 8.3,
    ratingLabel: "Audience Favorite",
    season: "summer",
    moods: ["clean", "summer", "soft"],
    recommendations: [
      "emir-voux-zingy",
      "essential-parfums-nice-bergamote",
      "french-avenue-safari-breeze"
    ],
    inspiredBy: {
      name: "Original Acqua di Parma creation",
      short: "Mediterranean Fig Citrus DNA"
    },
    noteMap: {
      top: ["italian-lemon", "italian-bergamot", "grapefruit"],
      heart: ["fig-nectar", "pink-pepper", "jasmine-petals"],
      base: ["fig-wood", "cedarwood", "benzoin"]
    }
  },
  {
    id: 25,
    slug: "acqua-di-parma-colonia-essenza",
    name: "Acqua di Parma Colonia Essenza Eau de Cologne",
    shortName: "Colonia Essenza",
    category: "Niche",
    image: "/products/AdP-Colonia-Essenza.png",
    sizes: { "2ml": 5, "5ml": 11, "10ml": 20 },
    badge: "LUXURY PICK",
    rating: 8.0,
    ratingLabel: "Audience Favorite",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "acqua-di-parma-colonia-pura",
      "terre-d-hermes-edt",
      "essential-parfums-nice-bergamote"
    ],
    inspiredBy: {
      name: "Original Acqua di Parma creation",
      short: "Citrus Woody Cologne DNA"
    },
    noteMap: {
      top: ["lemon", "orange", "bergamot", "grapefruit", "petitgrain"],
      heart: ["rosemary", "lily-of-the-valley", "rose", "jasmine", "cloves"],
      base: ["vetiver", "patchouli", "white-musk", "amber"]
    },
    discount: {
      size: "5ml",
      percent: 15
    }
  },
  {
    id: 26,
    slug: "acqua-di-parma-colonia-pura",
    name: "Acqua di Parma Colonia Pura Eau de Cologne",
    shortName: "Colonia Pura",
    category: "Niche",
    image: "/products/AdP-Colonia-Pura.png",
    sizes: { "2ml": 5, "5ml": 11, "10ml": 20 },
    badge: "LUXURY PICK",
    rating: 7.8,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean", "summer", "soft"],
    recommendations: [
      "acqua-di-parma-colonia-essenza",
      "calvin-klein-ck-all",
      "essential-parfums-nice-bergamote"
    ],
    inspiredBy: {
      name: "Original Acqua di Parma creation",
      short: "Fresh Citrus Musk DNA"
    },
    noteMap: {
      top: ["italian-bergamot", "italian-orange", "petitgrain"],
      heart: ["coriander-oil", "jasmine-sambac", "narcissus"],
      base: ["cedarwood", "patchouli", "musk"]
    }
  },
  {
    id: 27,
    slug: "bleu-de-chanel-edp",
    name: "Bleu de Chanel Eau de Parfum",
    shortName: "Bleu de Chanel",
    category: "Designer",
    image: "/products/BDC-EdP.png",
    sizes: { "2ml": 6.5, "5ml": 15, "10ml": 27 },
    badge: "BESTSELLER",
    rating: 9.2,
    ratingLabel: "Top Rated",
    season: "all",
    moods: ["signature", "clean", "date"],
    recommendations: [
      "rayhaan-nocturno-elixir",
      "afnan-turathi-blue",
      "prada-luna-rossa-ocean-edt"
    ],
    inspiredBy: {
      name: "Original Chanel creation",
      short: "Blue Aromatic Woody DNA"
    },
    noteMap: {
      top: ["grapefruit", "lemon", "mint"],
      heart: ["ginger", "nutmeg", "jasmine"],
      base: ["incense", "cedarwood", "sandalwood"]
    }
  },
  {
    id: 28,
    slug: "bois-imperial-essential-parfums",
    name: "Essential Parfums Bois Impérial Eau de Parfum",
    shortName: "Bois Impérial",
    category: "Niche",
    image: "/products/Bois-Impérial-by-Essential-Parfums.png",
    sizes: { "2ml": 4, "5ml": 9, "10ml": 16 },
    badge: "EDITOR'S CHOICE",
    rating: 8.9,
    ratingLabel: "Audience Favorite",
    season: "all",
    moods: ["signature", "clean", "rich"],
    recommendations: [
      "khadlaj-onyx-silver",
      "mancera-cedrat-boise",
      "essential-parfums-orange-x-santal"
    ],
    inspiredBy: {
      name: "Original Essential Parfums creation",
      short: "Modern Woody Spice DNA"
    },
    noteMap: {
      top: ["thai-basil", "timut-pepper"],
      heart: ["haitian-vetiver", "georgywood", "petalia"],
      base: ["akigalawood", "indonesian-patchouli", "ambrofix"]
    }
  },
  {
    id: 29,
    slug: "boss-bottled-beyond",
    name: "BOSS Bottled Beyond Eau de Parfum",
    shortName: "Bottled Beyond",
    category: "Designer",
    image: "/products/BOSS-Bottled-Beyond.png",
    sizes: { "2ml": 5.5, "5ml": 13, "10ml": 23 },
    badge: "TRENDING",
    rating: 7.7,
    ratingLabel: "Well Loved",
    season: "all",
    moods: ["signature", "date", "rich"],
    recommendations: [
      "boss-the-scent-elixir",
      "boss-the-scent-le-parfum",
      "ysl-lhomme-edp"
    ],
    inspiredBy: {
      name: "Original BOSS creation",
      short: "Ginger Leather DNA"
    },
    noteMap: {
      top: ["ginger"],
      heart: ["leather"],
      base: ["woody-notes"]
    },
    discount: {
      size: "10ml",
      percent: 15
    }
  },
  {
    id: 30,
    slug: "boss-the-scent-elixir",
    name: "BOSS The Scent Elixir Parfum Intense for Him",
    shortName: "The Scent Elixir",
    category: "Designer",
    image: "/products/BOSS-The-Scent-Elixir.png",
    sizes: { "2ml": 5.5, "5ml": 13, "10ml": 23 },
    badge: "LUXURY PICK",
    rating: 8.1,
    ratingLabel: "Audience Favorite",
    season: "winter",
    moods: ["date", "rich", "signature"],
    recommendations: [
      "boss-the-scent-le-parfum",
      "lattafa-asad-elixir",
      "rayhaan-crimson"
    ],
    inspiredBy: {
      name: "Original BOSS creation",
      short: "Spicy Ambery Woods DNA"
    },
    noteMap: {
      top: ["pimento"],
      heart: ["lavandin"],
      base: ["sandalwood"]
    }
  },
    {
    id: 31,
    slug: "boss-the-scent-le-parfum",
    name: "BOSS The Scent Le Parfum for Him",
    shortName: "The Scent Le Parfum",
    category: "Designer",
    image: "/products/BOSS-The-Scent-Le-Parfum.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "HIDDEN GEM",
    rating: 7.9,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["date", "soft", "rich"],
    recommendations: [
      "boss-the-scent-elixir",
      "dolce-gabbana-the-one-for-men-edt",
      "givenchy-gentleman-reserve-privee"
    ],
    inspiredBy: {
      name: "Original BOSS creation",
      short: "Ambery Iris Leather DNA"
    },
    noteMap: {
      top: ["maninka"],
      heart: ["iris"],
      base: ["leather"]
    }
  },
  {
    id: 32,
    slug: "calvin-klein-ck-all",
    name: "Calvin Klein CK All Eau de Toilette",
    shortName: "CK All",
    category: "Designer",
    image: "/products/CK-All.png",
    sizes: { "2ml": 2.5, "5ml": 6, "10ml": 11 },
    badge: "STAFF PICK",
    rating: 7.3,
    ratingLabel: "Popular Pick",
    season: "summer",
    moods: ["clean", "summer", "soft"],
    recommendations: [
      "acqua-di-parma-colonia-pura",
      "essential-parfums-nice-bergamote",
      "rayhaan-azul-edp"
    ],
    inspiredBy: {
      name: "Original Calvin Klein creation",
      short: "Fresh Citrus Musk DNA"
    },
    noteMap: {
      top: ["bergamot", "mandarin", "grapefruit-blossom"],
      heart: ["jasmine", "rhubarb", "freesia", "lily"],
      base: ["musk", "amber", "vetiver"]
    }
  },
  {
    id: 33,
    slug: "calvin-klein-defy-edt",
    name: "Calvin Klein Defy Eau de Toilette",
    shortName: "Defy EDT",
    category: "Designer",
    image: "/products/CK-Defy-EdT.png",
    sizes: { "2ml": 3, "5ml": 7, "10ml": 12 },
    badge: "FRESH DROP",
    rating: 7.5,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean", "signature", "summer"],
    recommendations: [
      "calvin-klein-defy-parfum",
      "prada-luna-rossa-ocean-edt",
      "jimmy-choo-man-blue"
    ],
    inspiredBy: {
      name: "Original Calvin Klein creation",
      short: "Fresh Aromatic Woods DNA"
    },
    noteMap: {
      top: ["bergamot", "mandarin", "cedar-leaf"],
      heart: ["lavender", "clary-sage", "violet-leaf"],
      base: ["vetiver", "amber", "musk"]
    }
  },
  {
    id: 34,
    slug: "calvin-klein-defy-parfum",
    name: "Calvin Klein Defy Parfum",
    shortName: "Defy Parfum",
    category: "Designer",
    image: "/products/CK-Defy-Parfum.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "HIDDEN GEM",
    rating: 7.6,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["signature", "date", "soft"],
    recommendations: [
      "calvin-klein-defy-edt",
      "prada-paradigme-edp",
      "narciso-rodriguez-for-him-bleu-noir-edp"
    ],
    inspiredBy: {
      name: "Original Calvin Klein creation",
      short: "Aromatic Sandalwood DNA"
    },
    noteMap: {
      top: ["mandarin", "pink-pepper", "cardamom"],
      heart: ["lavender", "geranium", "ginger"],
      base: ["cocoa-shell", "vetiver", "sandalwood"]
    }
  },
  {
    id: 35,
    slug: "chopard-oud-malaki",
    name: "Chopard Oud Malaki Eau de Parfum",
    shortName: "Oud Malaki",
    category: "Designer",
    image: "/products/Chopard-Oud-Malaki-EdP.png",
    sizes: { "2ml": 5.5, "5ml": 13, "10ml": 23 },
    badge: "TOP RATED",
    rating: 8.0,
    ratingLabel: "Audience Favorite",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "swiss-arabian-tobacco-01",
      "emir-voux-elegante",
      "bvlgari-man-in-black-edp"
    ],
    inspiredBy: {
      name: "Original Chopard creation",
      short: "Oud Tobacco Leather DNA"
    },
    noteMap: {
      top: ["grapefruit", "lavender", "artemisia"],
      heart: ["tobacco", "spices", "leather"],
      base: ["oud", "dark-woods", "ambergris"]
    }
  },
  {
    id: 36,
    slug: "creed-aventus-cologne",
    name: "Creed Aventus Cologne Eau de Parfum",
    shortName: "Aventus Cologne",
    category: "Niche",
    image: "/products/Creed-Aventus-Cologne.png",
    sizes: { "2ml": 11, "5ml": 25, "10ml": 45 },
    badge: "LUXURY PICK",
    rating: 9.3,
    ratingLabel: "Top Rated",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "armaf-club-de-nuit-intense",
      "mancera-cedrat-boise",
      "afnan-supremacy-collectors-edition"
    ],
    inspiredBy: {
      name: "Original Creed creation",
      short: "Fresh Aventus DNA"
    },
    noteMap: {
      top: ["calabrian-bergamot", "mandarin", "salty-marine-accord"],
      heart: ["ginger", "pineapple", "pink-pepper"],
      base: ["musk", "patchouli", "birch"]
    }
  },
  {
    id: 37,
    slug: "giorgio-armani-acqua-di-gio-profondo-parfum",
    name: "Giorgio Armani Acqua di Giò Profondo Parfum",
    shortName: "ADG Profondo Parfum",
    category: "Designer",
    image: "/products/AcquadiGiò-Profondo-Parfum.png",
    sizes: { "2ml": 5.5, "5ml": 13, "10ml": 23 },
    badge: "FRESH DROP",
    rating: 8.8,
    ratingLabel: "Audience Favorite",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "lattafa-suqraat-edp",
      "rasasi-hawas-ice",
      "thomas-kosmala-no7-le-sel-de-la-terre"
    ],
    inspiredBy: {
      name: "Original Giorgio Armani creation",
      short: "Deep Marine Aromatic DNA"
    },
    noteMap: {
      top: ["marine-notes", "green-mandarin"],
      heart: ["mimosa"],
      base: ["patchouli", "labdanum"]
    }
  },
  {
    id: 38,
    slug: "gisada-ambassador-men",
    name: "Gisada Ambassador Men Eau de Parfum",
    shortName: "Ambassador Men",
    category: "Designer",
    image: "/products/Gisada-Ambassador-Men-EdP.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "EDITOR'S CHOICE",
    rating: 8.6,
    ratingLabel: "Audience Favorite",
    season: "winter",
    moods: ["date", "rich", "signature"],
    recommendations: [
      "montblanc-explorer-extreme",
      "armaf-club-de-nuit-bling",
      "afnan-9pm-rebel"
    ],
    inspiredBy: {
      name: "Original Gisada creation",
      short: "Sweet Fruity Aromatic DNA"
    },
    noteMap: {
      top: ["green-mandarin", "apple", "cardamom", "violet"],
      heart: ["mango", "lavender", "black-pepper", "patchouli", "peony"],
      base: ["vanilla", "amber", "teak-wood", "vetiver", "moss"]
    }
  },
  {
    id: 39,
    slug: "givenchy-gentleman-reserve-privee",
    name: "Givenchy Gentleman Réserve Privée Eau de Parfum",
    modalName: "Givenchy Gentleman Réserve Privée EDP",
    shortName: "Gentleman Réserve Privée",
    category: "Designer",
    image: "/products/Givenchy-Gentleman-EdP-Réserve-Privée.png",
    sizes: { "2ml": 5, "5ml": 12, "10ml": 21 },
    badge: "LUXURY PICK",
    rating: 8.7,
    ratingLabel: "Audience Favorite",
    season: "winter",
    moods: ["rich", "date", "soft"],
    recommendations: [
      "lhomme-ideal-guerlain-edt",
      "tom-ford-noir-extreme",
      "boss-the-scent-le-parfum"
    ],
    inspiredBy: {
      name: "Original Givenchy creation",
      short: "Whisky Iris Amber DNA"
    },
    noteMap: {
      top: ["bergamot", "whisky"],
      heart: ["chestnut", "orris", "benzoin"],
      base: ["cedarwood", "vetiver", "patchouli"]
    }
  },
  {
    id: 40,
    slug: "jimmy-choo-man-blue",
    name: "Jimmy Choo Man Blue Eau de Toilette",
    shortName: "Man Blue",
    category: "Designer",
    image: "/products/Jimmy-Choo-Man-Blue-EdT.png",
    sizes: { "2ml": 3.5, "5ml": 8, "10ml": 14 },
    badge: "STAFF PICK",
    rating: 7.4,
    ratingLabel: "Popular Pick",
    season: "summer",
    moods: ["clean", "summer", "soft"],
    recommendations: [
      "versace-man-eau-fraiche",
      "calvin-klein-defy-edt",
      "prada-luna-rossa-ocean-edt"
    ],
    inspiredBy: {
      name: "Original Jimmy Choo creation",
      short: "Fresh Aromatic Leather DNA"
    },
    noteMap: {
      top: ["lavender", "black-pepper", "clary-sage", "bergamot"],
      heart: ["ambergris", "leather", "cypress", "apple", "pineapple"],
      base: ["vanilla", "sandalwood", "vetiver", "patchouli"]
    }
  },
    {
    id: 41,
    slug: "ysl-lhomme-edp",
    name: "Yves Saint Laurent L'Homme Eau de Parfum",
    shortName: "YSL L'Homme",
    category: "Designer",
    image: "/products/L'Homme-EdP-YSL.png",
    sizes: { "2ml": 5.5, "5ml": 13, "10ml": 23 },
    badge: "BESTSELLER",
    rating: 8.1,
    ratingLabel: "Audience Favorite",
    season: "all",
    moods: ["soft", "date", "signature"],
    recommendations: [
      "narciso-rodriguez-for-him-bleu-noir-edp",
      "terre-d-hermes-edt",
      "calvin-klein-defy-parfum"
    ],
    inspiredBy: {
      name: "Original Yves Saint Laurent creation",
      short: "Citrus Woody Amber DNA"
    },
    noteMap: {
      top: ["bitter-orange"],
      heart: ["oakwood"],
      base: ["vetiver"]
    },
    discount: {
      size: "10ml",
      percent: 20
    }
  },
  {
    id: 42,
    slug: "lhomme-ideal-guerlain-edt",
    name: "L'Homme Idéal de Guerlain Paris Eau de Toilette",
    shortName: "L'Homme Idéal",
    category: "Designer",
    image: "/products/L'Homme-Idéal-De-Guerlain-Paris-EDT.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "TOP RATED",
    rating: 8.4,
    ratingLabel: "Audience Favorite",
    season: "all",
    moods: ["soft", "date", "signature"],
    recommendations: [
      "givenchy-gentleman-reserve-privee",
      "tom-ford-noir-extreme",
      "bvlgari-man-in-black-edp"
    ],
    inspiredBy: {
      name: "Original Guerlain creation",
      short: "Almond Amaretto Woods DNA"
    },
    noteMap: {
      top: ["citruses", "rosemary", "orange-blossom"],
      heart: ["almond", "tonka-bean"],
      base: ["vetiver", "cedarwood", "leather"]
    }
  },
  {
    id: 43,
    slug: "mancera-cedrat-boise",
    name: "Mancera Cedrat Boise Eau de Parfum",
    shortName: "Cedrat Boise",
    category: "Niche",
    image: "/products/Mancera-Cedrat-Boise-EdP.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "BESTSELLER",
    rating: 9.0,
    ratingLabel: "Top Rated",
    season: "all",
    moods: ["signature", "summer", "clean"],
    recommendations: [
      "creed-aventus-cologne",
      "bois-imperial-essential-parfums",
      "montblanc-explorer-extreme"
    ],
    inspiredBy: {
      name: "Original Mancera creation",
      short: "Citrus Woody Leather DNA"
    },
    noteMap: {
      top: ["sicilian-citruses", "black-currant", "cold-spices"],
      heart: ["aquatic-jasmine", "patchouli-leaves"],
      base: ["woody-notes", "leather", "oakmoss", "vanilla"]
    }
  },
  {
    id: 44,
    slug: "montblanc-explorer-extreme",
    name: "Montblanc Explorer Extreme Parfum",
    shortName: "Explorer Extreme",
    category: "Designer",
    image: "/products/Montblanc-Explorer-Extreme-Parfum.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "SIGNATURE",
    rating: 7.8,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["signature", "date", "rich"],
    recommendations: [
      "mancera-cedrat-boise",
      "armaf-club-de-nuit-precieux-i",
      "gisada-ambassador-men"
    ],
    inspiredBy: {
      name: "Original Montblanc creation",
      short: "Amber Leather Adventure DNA"
    },
    noteMap: {
      top: ["bergamot"],
      heart: ["patchouli"],
      base: ["amber"]
    }
  },
  {
    id: 45,
    slug: "narciso-rodriguez-for-him-bleu-noir-edp",
    name: "Narciso Rodriguez for Him Bleu Noir Eau de Parfum",
    modalName: "Narciso Rodriguez Bleu Noir EDP",
    shortName: "Bleu Noir",
    category: "Designer",
    image: "/products/Narciso-Rodriguez-for-Him-Bleu-Noir-EdP.png",
    sizes: { "2ml": 5.5, "5ml": 13, "10ml": 23 },
    badge: "LUXURY PICK",
    rating: 8.2,
    ratingLabel: "Audience Favorite",
    season: "all",
    moods: ["soft", "clean", "signature"],
    recommendations: [
      "ysl-lhomme-edp",
      "narciso-rodriguez-poudree",
      "calvin-klein-defy-parfum"
    ],
    inspiredBy: {
      name: "Original Narciso Rodriguez creation",
      short: "Dark Musky Woods DNA"
    },
    noteMap: {
      top: ["bergamot", "black-pepper"],
      heart: ["musk", "blue-cedar", "black-ebony"],
      base: ["vetiver", "amber"]
    }
  },
  {
    id: 46,
    slug: "terre-d-hermes-edt",
    name: "Terre d'Hermès Eau de Toilette",
    shortName: "Terre d'Hermès",
    category: "Designer",
    image: "/products/Terre-d'Hermès-EdT.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "TOP RATED",
    rating: 8.9,
    ratingLabel: "Audience Favorite",
    season: "summer",
    moods: ["signature", "clean", "soft"],
    recommendations: [
      "acqua-di-parma-colonia-essenza",
      "essential-parfums-orange-x-santal",
      "bois-imperial-essential-parfums"
    ],
    inspiredBy: {
      name: "Original Hermès creation",
      short: "Mineral Citrus Woods DNA"
    },
    noteMap: {
      top: ["grapefruit"],
      heart: ["flint"],
      base: ["cedarwood"]
    }
  },
  {
    id: 47,
    slug: "tom-ford-noir-extreme",
    name: "Tom Ford Noir Extreme Eau de Parfum",
    shortName: "Noir Extreme",
    category: "Designer",
    image: "/products/Tom-Ford-Noir-Extreme-EdP.png",
    sizes: { "2ml": 7.5, "5ml": 17, "10ml": 30 },
    badge: "LUXURY PICK",
    rating: 9.1,
    ratingLabel: "Top Rated",
    season: "winter",
    moods: ["rich", "date", "soft"],
    recommendations: [
      "givenchy-gentleman-reserve-privee",
      "boss-the-scent-elixir",
      "bvlgari-man-in-black-edp"
    ],
    inspiredBy: {
      name: "Original Tom Ford creation",
      short: "Amber Kulfi DNA"
    },
    noteMap: {
      top: ["neroli", "saffron", "cardamom", "mandarin", "nutmeg"],
      heart: ["kulfi", "rose", "jasmine", "orange-blossom"],
      base: ["sandalwood", "vanilla", "amber", "woody-notes"]
    }
  },
  {
    id: 48,
    slug: "afnan-9pm-night-out",
    name: "Afnan 9PM Night Out Extrait de Parfum",
    shortName: "9PM Night Out",
    category: "Arabian",
    image: "/products/9pm-night-out.png",
    sizes: { "5ml": 6, "10ml": 11, "20ml": 20 },
    badge: "NIGHT OUT",
    rating: 8.6,
    ratingLabel: "Night Beast",
    season: "winter",
    moods: ["date", "rich", "signature"],
    recommendations: [
      "afnan-9pm-rebel",
      "tom-ford-noir-extreme",
      "lattafa-khamrah-qahwa"
    ],
    inspiredBy: {
      name: "Original Afnan creation",
      short: "Sweet Boozy Nightlife DNA"
    },
    noteMap: {
      top: ["dragon-fruit", "bergamot", "cognac", "lavender", "apple"],
      heart: ["cardamom", "mahonial", "suede", "toffee", "cedarwood"],
      base: ["tonka-bean", "akigalawood", "ambrofix","patchouli"]
    }
  },
  {
    id: 49,
    slug: "rasasi-hawas-ice",
    name: "Rasasi Hawas Ice for Him Eau de Parfum",
    shortName: "Hawas Ice",
    category: "Arabian",
    image: "/products/rasasi-hawas-ice.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "CROWD FAVORITE",
    rating: 8.4,
    ratingLabel: "Fresh King",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "rayhaan-pacific-aura",
      "giorgio-armani-acqua-di-gio-profondo-parfum",
      "ysl-y-iced-cologne"
    ],
    inspiredBy: {
      name: "Paco Rabanne Invictus Aqua",
      short: "Invictus Aqua DNA"
    },
    noteMap: {
      top: ["frozen-apple", "italian-lemon", "sicilian-bergamot", "star-anise"],
      heart: ["plum", "orange-blossom", "cardamom"],
      base: ["musk", "amber", "driftwood", "moss"]
    }
  },
  {
    id: 50,
    slug: "armaf-club-de-nuit-precieux-i",
    name: "Armaf Club de Nuit Precieux 1 Extrait de Parfum",
    shortName: "CDN Precieux 1",
    category: "Arabian",
    image: "/products/armaf-club-de-nuit-precieux.png",
    sizes: { "2ml": 4, "5ml": 9, "10ml": 16 },
    badge: "TOP RATED",
    rating: 9.1,
    ratingLabel: "Top Rated",
    season: "winter",
    moods: ["signature", "rich", "date"],
    recommendations: [
      "afnan-supremacy-collectors-edition",
      "armaf-club-de-nuit-intense",
      "creed-aventus-cologne"
    ],
    inspiredBy: {
      name: "Creed Absolu Aventus",
      short: "Absolu Aventus DNA"
    },
    noteMap: {
      top: ["pineapple", "bergamot", "caramel", "pink-pepper", "pear"],
      heart: ["oakmoss", "white-woods", "jasmine", "lily-of-the-valley", "anise"],
      base: ["ambroxan", "cedarwood", "amber", "leather", "vanilla"]
    }
  },
    {
    id: 51,
    slug: "french-avenue-safari-breeze",
    name: "French Avenue Safari Breeze Eau de Parfum",
    shortName: "Safari Breeze",
    category: "Arabian",
    image: "/products/french-avenue-safari-breeze.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "SUMMER HIT",
    rating: 7.9,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean", "summer", "soft"],
    recommendations: [
      "rayhaan-pacific-aura",
      "acqua-di-parma-fico-di-amalfi",
      "rayhaan-aquatica"
    ],
    inspiredBy: {
      name: "Tales from Zanzibar by Memoirs of a Perfume Collector",
      short: "Tales from Zanzibar DNA"
    },
    noteMap: {
      top: ["black-currant", "coconut", "grapefruit"],
      heart: ["spearmint", "jasmine"],
      base: ["vetiver", "amber", "oakmoss"]
    }
  },
  {
    id: 52,
    slug: "lattafa-dynasty",
    name: "Lattafa Dynasty Eau de Parfum",
    shortName: "Dynasty",
    category: "Arabian",
    image: "/products/lattafa-dynasty.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "CROWD FAVORITE",
    rating: 8.1,
    ratingLabel: "Popular Pick",
    season: "all",
    moods: ["signature", "rich", "date"],
    recommendations: [
      "khadlaj-onyx-silver",
      "calvin-klein-defy-parfum",
      "gisada-ambassador-men"
    ],
    inspiredBy: {
      name: "Clive Christian L Red Tea Vetiver",
      short: "Red Tea Vetiver DNA"
    },
    noteMap: {
      top: ["bergamot", "ginger", "clary-sage", "nutmeg", "raspberry"],
      heart: ["rooibos-tea", "suede"],
      base: ["amberwood", "cedarwood", "cashmeran"]
    }
  },
  {
    id: 53,
    slug: "dolce-gabbana-the-one-for-men-edt",
    name: "Dolce&Gabbana The One for Men Eau de Toilette",
    modalName: "Dolce&Gabbana The One for Men EDT",
    shortName: "The One for Men",
    category: "Designer",
    image: "/products/dolce-gabbana-the-one-edt.png",
    sizes: { "2ml": 3.5, "5ml": 8, "10ml": 14 },
    badge: "DATE NIGHT",
    rating: 8.7,
    ratingLabel: "Elegant Pick",
    season: "winter",
    moods: ["date", "soft", "signature"],
    recommendations: [
      "boss-the-scent-le-parfum",
      "givenchy-gentleman-reserve-privee",
      "tom-ford-noir-extreme"
    ],
    inspiredBy: {
      name: "Original Dolce&Gabbana creation",
      short: "Spicy Tobacco DNA"
    },
    noteMap: {
      top: ["grapefruit", "coriander", "basil"],
      heart: ["cardamom", "ginger", "orange-blossom"],
      base: ["amber", "tobacco", "cedarwood"]
    }
  },
  {
    id: 54,
    slug: "versace-man-eau-fraiche",
    name: "Versace Man Eau Fraîche Eau de Toilette",
    shortName: "Man Eau Fraîche",
    category: "Designer",
    image: "/products/versace-man-eau-fraiche.png",
    sizes: { "2ml": 3, "5ml": 7, "10ml": 12 },
    badge: "BESTSELLER",
    rating: 8.3,
    ratingLabel: "Fresh Favorite",
    season: "summer",
    moods: ["clean", "summer", "soft"],
    recommendations: [
      "jimmy-choo-man-blue",
      "acqua-di-parma-fico-di-amalfi",
      "dolce-gabbana-light-blue-pour-homme-2025"
    ],
    inspiredBy: {
      name: "Original Versace creation",
      short: "Fresh Mediterranean DNA"
    },
    noteMap: {
      top: ["white-lemon", "rosewood", "carambola"],
      heart: ["tarragon", "cedar-leaves", "clary-sage"],
      base: ["musk", "amber", "sycamore-wood"]
    }
  },
  {
    id: 55,
    slug: "emir-voux-zingy",
    name: "Paris Corner Emir Voux Zingy Eau de Parfum",
    shortName: "Voux Zingy",
    category: "Arabian",
    image: "/products/emir-voux-zingy.png",
    sizes: { "5ml": 3.5, "10ml": 6, "20ml": 12 },
    badge: "SUMMER HIT",
    rating: 8.0,
    ratingLabel: "Fresh Pick",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "lattafa-maahir-legacy",
      "essential-parfums-nice-bergamote",
      "acqua-di-parma-fico-di-amalfi"
    ],
    inspiredBy: {
      name: "Xerjoff Torino 21",
      short: "Torino 21 DNA"
    },
    noteMap: {
      top: ["basil", "bergamot", "italian-citron", "lemon"],
      heart: ["jasmine", "ambrettolide", "verbena"],
      base: ["musk"]
    }
  },
  {
    id: 56,
    slug: "rayhaan-crimson",
    name: "Rayhaan Crimson Eau de Parfum",
    shortName: "Crimson",
    category: "Arabian",
    image: "/products/rayhaan-crimson.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "HIDDEN GEM",
    rating: 8.4,
    ratingLabel: "Bold Choice",
    season: "winter",
    moods: ["date", "rich", "signature"],
    recommendations: [
      "lattafa-asad-elixir",
      "lattafa-qaed-al-fursan-untamed",
      "tom-ford-noir-extreme"
    ],
    inspiredBy: {
      name: "Creed Centaurus",
      short: "Centaurus DNA"
    },
    noteMap: {
      top: ["cinnamon", "cardamom", "pink-pepper"],
      heart: ["patchouli", "heliotropin"],
      base: ["benzoin", "vanilla", "tonka-bean"]
    }
  },
  {
    id: 57,
    slug: "rasasi-hawas-black",
    name: "Rasasi Hawas Black Eau de Parfum",
    shortName: "Hawas Black",
    category: "Arabian",
    image: "/products/rasasi-hawas-black.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "STAFF PICK",
    rating: 8.8,
    ratingLabel: "Top Seller",
    season: "all",
    moods: ["signature", "date", "rich"],
    recommendations: [
      "afnan-supremacy-collectors-edition",
      "armaf-club-de-nuit-intense",
      "mancera-cedrat-boise"
    ],
    inspiredBy: {
      name: "Nishane Hacivat",
      short: "Hacivat DNA"
    },
    noteMap: {
      top: ["pineapple", "grapefruit", "bergamot"],
      heart: ["cedarwood", "patchouli", "jasmine"],
      base: ["oakmoss", "woody-notes", "amber"]
    }
  },
  {
    id: 58,
    slug: "khadlaj-onyx-silver",
    name: "Khadlaj Onyx Silver Eau de Parfum",
    shortName: "Onyx Silver",
    category: "Arabian",
    image: "/products/khadlaj-onyx-silver.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "EDITOR'S CHOICE",
    rating: 8.2,
    ratingLabel: "Fresh Spicy",
    season: "all",
    moods: ["signature", "clean", "date"],
    recommendations: [
      "bois-imperial-essential-parfums",
      "khadlaj-shiyaaka-snow-edp",
      "calvin-klein-defy-parfum"
    ],
    inspiredBy: {
      name: "Parfums de Marly Castley",
      short: "Castley DNA"
    },
    noteMap: {
      top: ["bergamot", "ginger", "black-pepper"],
      heart: ["petitgrain", "cardamom"],
      base: ["patchouli", "labdanum", "benzoin", "tonka-bean"]
    }
  },
  {
    id: 59,
    slug: "arabiyat-prestige-fahad-gaze",
    name: "Arabiyat Prestige Fahad Gaze Eau de Parfum",
    shortName: "Fahad Gaze",
    category: "Arabian",
    image: "/products/arabiyat-prestige-fahad-gaze.png",
    sizes: { "5ml": 6, "10ml": 11, "20ml": 20 },
    badge: "HIDDEN GEM",
    rating: 8.4,
    ratingLabel: "Elegant Pick",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "ysl-myslf-edp",
      "tom-ford-noir-extreme",
      "boss-the-scent-elixir"
    ],
    inspiredBy: {
      name: "Gucci Guilty Elixir de Parfum pour Homme",
      short: "Guilty Elixir DNA"
    },
    noteMap: {
      top: ["spices", "elemi", "metallic-notes"],
      heart: ["orange-blossom", "incense", "patchouli"],
      base: ["ambergris", "vanilla", "moss"]
    }
  },
  {
    id: 60,
    slug: "narciso-rodriguez-poudree",
    name: "Narciso Rodriguez NARCISO Poudrée Eau de Parfum",
    modalName: "Narciso Rodriguez NARCISO Poudrée EDP",
    shortName: "NARCISO Poudrée",
    category: "Designer",
    image: "/products/narciso-rodriguez-poudree.png",
    sizes: { "2ml": 5, "5ml": 12, "10ml": 21 },
    badge: "SIGNATURE",
    rating: 8.9,
    ratingLabel: "Elegant Favorite",
    season: "all",
    moods: ["soft", "rich", "signature"],
    recommendations: [
      "narciso-rodriguez-for-him-bleu-noir-edp",
      "my-geisha-jasmine-in-the-sun",
      "ministry-of-oud-oud-satin"
    ],
    inspiredBy: {
      name: "Original Narciso Rodriguez creation",
      short: "Powdery Musk DNA"
    },
    noteMap: {
      top: ["white-jasmine", "bulgarian-rose"],
      heart: ["powdery-musk"],
      base: ["vetiver", "black-cedar", "white-cedar"]
    }
  },
    {
    id: 61,
    slug: "ysl-black-opium-le-parfum",
    name: "Yves Saint Laurent Black Opium Le Parfum",
    shortName: "Black Opium Le Parfum",
    category: "Designer",
    image: "/products/ysl-black-opium-le-parfum.png",
    sizes: { "2ml": 7, "5ml": 16, "10ml": 29 },
    badge: "SIGNATURE",
    rating: 9.0,
    ratingLabel: "Iconic Pick",
    season: "winter",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "lattafa-khamrah-qahwa",
      "tom-ford-noir-extreme",
      "narciso-rodriguez-poudree"
    ],
    inspiredBy: {
      name: "Original Yves Saint Laurent creation",
      short: "Vanilla Coffee DNA"
    },
    noteMap: {
      top: ["pear", "cinnamon", "green-mandarin"],
      heart: ["jasmine-sambac", "solar-notes", "orange-blossom"],
      base: ["madagascar-vanilla", "bourbon-vanilla", "vanilla-absolute", "black-coffee", "vanilla-orchid", "patchouli"]
    }
  },
  {
    id: 62,
    slug: "french-avenue-pinnace-oryn",
    name: "French Avenue Pinnace Oryn Eau de Parfum",
    shortName: "Pinnace Oryn",
    category: "Arabian",
    image: "/products/french-avenue-pinnace-oryn.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "ARABIAN GEM",
    rating: 8.7,
    ratingLabel: "Luxury Fresh",
    season: "summer",
    moods: ["clean", "signature", "summer"],
    recommendations: [
      "khadlaj-island-dreams",
      "acqua-di-parma-colonia-pura",
      "dolce-gabbana-light-blue-pour-homme-2025"
    ],
    inspiredBy: {
      name: "Louis Vuitton Afternoon Swim",
      short: "Afternoon Swim DNA"
    },
    noteMap: {
      top: ["bergamot", "orange", "mandarin"],
      heart: ["ginger"],
      base: ["ambergris"]
    }
  },
  {
    id: 63,
    slug: "riiffs-freeze-extrait",
    name: "RiiFFS Freeze Extrait de Parfum",
    shortName: "RiiFFS Freeze",
    category: "Arabian",
    image: "/products/riiffs-freeze-extrait.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "MOST WANTED",
    rating: 8.3,
    ratingLabel: "Fresh Favorite",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "ysl-y-iced-cologne",
      "french-avenue-ravine-ice",
      "lattafa-maahir-legacy"
    ],
    inspiredBy: {
      name: "Original RiiFFS creation",
      short: "Icy Citrus Mint DNA"
    },
    noteMap: {
      top: ["spearmint", "calabrian-bergamot", "lemon-zest", "grapefruit", "snow-accord"],
      heart: ["ice-accord", "ginger", "tea", "sage"],
      base: ["peony", "ambermax", "cedarwood"]
    }
  },
  {
    id: 64,
    slug: "lattafa-maahir-legacy",
    name: "Lattafa Maahir Legacy Eau de Parfum",
    shortName: "Maahir Legacy",
    category: "Arabian",
    image: "/products/lattafa-maahir-legacy.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "FRESH DROP",
    rating: 8.5,
    ratingLabel: "Fresh Signature",
    season: "summer",
    moods: ["clean", "signature", "summer"],
    recommendations: [
      "emir-voux-zingy",
      "prada-luna-rossa-ocean-edt",
      "ysl-y-iced-cologne"
    ],
    inspiredBy: {
      name: "Parfums de Marly Sedley",
      short: "Sedley DNA"
    },
    noteMap: {
      top: ["lime", "grapefruit", "lavender", "spearmint", "pineapple"],
      heart: ["juniper-berries", "rosemary", "olibanum", "geranium", "black-pepper"],
      base: ["vetiver", "cashmeran", "ambroxan", "oakmoss", "tonka-bean"]
    }
  },
  {
    id: 65,
    slug: "ysl-y-iced-cologne",
    name: "Yves Saint Laurent Y Iced Cologne Eau de Toilette Intense",
    modalName: "YSL Y Iced Cologne EDT Intense",
    shortName: "Y Iced Cologne",
    category: "Designer",
    image: "/products/ysl-y-iced-cologne.png",
    sizes: { "2ml": 5.5, "5ml": 13, "10ml": 23 },
    badge: "PLAYNICE PICK",
    rating: 8.8,
    ratingLabel: "Summer Hit",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "riiffs-freeze-extrait",
      "lattafa-maahir-legacy",
      "prada-luna-rossa-ocean-edt"
    ],
    inspiredBy: {
      name: "Original Yves Saint Laurent creation",
      short: "Iced Mint Y DNA"
    },
    noteMap: {
      top: ["iced-mint", "arctical"],
      heart: ["living-mint", "blue-sage"],
      base: ["ambroxan", "patchouli"]
    },
  },
  {
    id: 66,
    slug: "valentino-uomo-born-in-roma-coral-fantasy",
    name: "Valentino Uomo Born in Roma Coral Fantasy Eau de Toilette",
    modalName: "Valentino Uomo Born in Roma Coral Fantasy",
    shortName: "Coral Fantasy",
    category: "Designer",
    image: "/products/valentino-coral-fantasy.png",
    sizes: { "2ml": 5, "5ml": 12, "10ml": 21 },
    badge: "PLAYNICE PICK",
    rating: 9.1,
    ratingLabel: "Crowd Favorite",
    season: "all",
    moods: ["date", "rich", "signature"],
    recommendations: [
      "afnan-9pm-rebel",
      "dolce-gabbana-the-one-for-men-edt",
      "gisada-ambassador-men"
    ],
    inspiredBy: {
      name: "Original Valentino creation",
      short: "Red Apple Tobacco DNA"
    },
    noteMap: {
      top: ["red-apple", "cardamom", "calabrian-bergamot"],
      heart: ["lavender", "bourbon-geranium", "clary-sage"],
      base: ["tobacco-leaf", "patchouli", "haitian-vetiver"]
    },
  },
  {
    id: 67,
    slug: "dolce-gabbana-light-blue-pour-homme-2025",
    name: "Dolce&Gabbana Light Blue Pour Homme Eau de Toilette (2025)",
    modalName: "D&G Light Blue Pour Homme EDT (2025)",
    shortName: "Light Blue Pour Homme",
    category: "Designer",
    image: "/products/dolce-gabbana-light-blue-2025.png",
    sizes: { "2ml": 4, "5ml": 9, "10ml": 16 },
    badge: "SUMMER HIT",
    rating: 8.8,
    ratingLabel: "Summer Icon",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "versace-man-eau-fraiche",
      "ysl-y-iced-cologne",
      "acqua-di-parma-fico-di-amalfi"
    ],
    inspiredBy: {
      name: "Original Dolce&Gabbana creation",
      short: "Mediterranean Citrus DNA"
    },
    noteMap: {
      top: ["lemon"],
      heart: ["rosemary"],
      base: ["patchouli"]
    },
  },
  {
    id: 68,
    slug: "bvlgari-man-in-black-edp",
    name: "BVLGARI Man in Black Eau de Parfum",
    shortName: "Man in Black",
    category: "Designer",
    image: "/products/bvlgari-man-in-black-edp.png",
    sizes: { "2ml": 5, "5ml": 12, "10ml": 21 },
    badge: "DATE NIGHT",
    rating: 8.9,
    ratingLabel: "Bold Classic",
    season: "winter",
    moods: ["date", "rich", "signature"],
    recommendations: [
      "tom-ford-noir-extreme",
      "givenchy-gentleman-reserve-privee",
      "dolce-gabbana-the-one-for-men-edt"
    ],
    inspiredBy: {
      name: "Original BVLGARI creation",
      short: "Rum Leather DNA"
    },
    noteMap: {
      top: ["spices", "rum", "tobacco"],
      heart: ["leather", "iris", "tuberose"],
      base: ["tonka-bean", "guaiac-wood", "benzoin"]
    },
  },
  {
    id: 69,
    slug: "mancera-aoud-lemon-mint",
    name: "Mancera Aoud Lemon Mint Eau de Parfum",
    shortName: "Aoud Lemon Mint",
    category: "Niche",
    image: "/products/mancera-aoud-lemon-mint.png",
    sizes: { "2ml": 5, "5ml": 11, "10ml": 20 },
    badge: "EDITOR'S CHOICE",
    rating: 8.7,
    ratingLabel: "Niche Favorite",
    season: "all",
    moods: ["summer", "rich", "signature"],
    recommendations: [
      "mancera-cedrat-boise",
      "north-stag-expressions-ii-deux",
      "chopard-oud-malaki"
    ],
    inspiredBy: {
      name: "Original Mancera creation",
      short: "Lemon Oud Mint DNA"
    },
    noteMap: {
      top: ["sicilian-lemon", "coriander", "black-pepper", "almond"],
      heart: ["oud", "jasmine", "patchouli-leaves", "fresh-mint"],
      base: ["leather", "amber", "vanilla", "haitian-vetiver", "white-musk"]
    },
  },
  {
    id: 70,
    slug: "prada-paradigme-edp",
    name: "Prada Paradigme Eau de Parfum",
    shortName: "Paradigme",
    category: "Designer",
    image: "/products/prada-paradigme-edp.png",
    sizes: { "2ml": 6, "5ml": 14, "10ml": 25 },
    badge: "BESTSELLER",
    rating: 9.0,
    ratingLabel: "Luxury Pick",
    season: "all",
    moods: ["signature", "rich", "clean"],
    recommendations: [
      "prada-luna-rossa-ocean-edt",
      "ysl-lhomme-edp",
      "narciso-rodriguez-for-him-bleu-noir-edp"
    ],
    inspiredBy: {
      name: "Original Prada creation",
      short: "Amber Woods DNA"
    },
    noteMap: {
      top: ["calabrian-bergamot", "musk"],
      heart: ["bourbon-geranium", "rose-geranium"],
      base: ["peru-balsam", "benzoin", "guaiac-wood"]
    },
  },
    {
    id: 71,
    slug: "ysl-myslf-edp",
    name: "Yves Saint Laurent MYSLF Eau de Parfum",
    shortName: "MYSLF",
    category: "Designer",
    image: "/products/ysl-myslf-edp.png",
    sizes: { "2ml": 5.5, "5ml": 13, "10ml": 23 },
    badge: "TOP RATED",
    rating: 8.8,
    ratingLabel: "Modern Signature",
    season: "all",
    moods: ["clean", "signature", "date"],
    recommendations: [
      "prada-paradigme-edp",
      "bleu-de-chanel-edp",
      "prada-luna-rossa-ocean-edt"
    ],
    inspiredBy: {
      name: "Original Yves Saint Laurent creation",
      short: "Orange Blossom Woods DNA"
    },
    noteMap: {
      top: ["calabrian-bergamot"],
      heart: ["tunisian-orange-blossom-absolute"],
      base: ["warm-woods", "patchouli", "ambrofix"]
    },
  },
  {
    id: 72,
    slug: "carolina-herrera-bad-boy-cobalt-edp",
    name: "Carolina Herrera Bad Boy Cobalt Eau de Parfum Électrique",
    modalName: "Carolina Herrera Bad Boy Cobalt Électrique",
    shortName: "Bad Boy Cobalt",
    category: "Designer",
    image: "/products/ch-bad-boy-cobalt-edp.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "PLAYNICE PICK",
    rating: 8.6,
    ratingLabel: "Fresh Bold",
    season: "all",
    moods: ["date", "signature", "clean"],
    recommendations: [
      "valentino-uomo-born-in-roma-coral-fantasy",
      "calvin-klein-defy-parfum",
      "gisada-ambassador-men"
    ],
    inspiredBy: {
      name: "Original Carolina Herrera creation",
      short: "Plum Aromatic DNA"
    },
    noteMap: {
      top: ["pink-pepper", "lavender"],
      heart: ["geranium", "black-plum"],
      base: ["truffle-accord", "vetiver", "cedarwood"]
    },
  },
  {
    id: 73,
    slug: "prada-luna-rossa-ocean-edt",
    name: "Prada Luna Rossa Ocean Eau de Toilette",
    shortName: "Luna Rossa Ocean",
    category: "Designer",
    image: "/products/prada-luna-rossa-ocean-edt.png",
    sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
    badge: "SIGNATURE",
    rating: 8.5,
    ratingLabel: "Clean Favorite",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "ysl-myslf-edp",
      "ysl-y-iced-cologne",
      "giorgio-armani-acqua-di-gio-profondo-parfum"
    ],
    inspiredBy: {
      name: "Original Prada creation",
      short: "Neo Fresh Ocean DNA"
    },
    noteMap: {
      top: ["bergamot"],
      heart: ["lavender", "sage", "iris"],
      base: ["vetiver", "tonka-bean"]
    },
  },
  {
    id: 74,
    slug: "thomas-kosmala-no7-le-sel-de-la-terre",
    name: "Thomas Kosmala No. 7 Le Sel de la Terre Eau de Parfum",
    modalName: "Thomas Kosmala No. 7 Le Sel de la Terre EDP",
    shortName: "No. 7 Le Sel de la Terre",
    category: "Niche",
    image: "/products/thomas-kosmala-no7-le-sel-de-la-terre.png",
    sizes: { "2ml": 6.5, "5ml": 15, "10ml": 27 },
    badge: "LUXURY PICK",
    rating: 9.2,
    ratingLabel: "Niche Masterpiece",
    season: "summer",
    moods: ["summer", "signature", "clean"],
    recommendations: [
      "giorgio-armani-acqua-di-gio-profondo-parfum",
      "rayhaan-azul-edp",
      "dolce-gabbana-light-blue-pour-homme-2025"
    ],
    inspiredBy: {
      name: "Original Thomas Kosmala creation",
      short: "Marine Salt DNA"
    },
    noteMap: {
      top: ["bergamot", "italian-lemon", "fresh-marine-notes"],
      heart: ["aqua-accord", "fresh-florals"],
      base: ["fresh-woods", "musk"]
    },
  },
  {
    id: 75,
    slug: "jean-paul-gaultier-le-beau-edt",
    name: "Jean Paul Gaultier Le Beau Eau de Toilette",
    shortName: "Le Beau",
    category: "Designer",
    image: "/products/jean-paul-gaultier-le-beau-edt.png",
    sizes: { "2ml": 5, "5ml": 12, "10ml": 21 },
    badge: "MOST WANTED",
    rating: 9.2,
    ratingLabel: "Summer Icon",
    season: "summer",
    moods: ["summer", "date", "signature"],
    recommendations: [
      "rayhaan-aquatica",
      "french-avenue-safari-breeze",
      "khadlaj-island-dreams"
    ],
    inspiredBy: {
      name: "Original Jean Paul Gaultier creation",
      short: "Coconut Tonka DNA"
    },
    noteMap: {
      top: ["bergamot"],
      heart: ["coconut-wood"],
      base: ["tonka-bean"]
    },
  },
  {
    id: 76,
    slug: "rayhaan-azul-edp",
    name: "Rayhaan Azul Eau de Parfum",
    shortName: "Azul",
    category: "Arabian",
    image: "/products/rayhaan-azul.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "SUMMER HIT",
    rating: 8.8,
    ratingLabel: "Summer Favorite",
    season: "summer",
    moods: ["summer", "clean", "signature"],
    recommendations: [
      "thomas-kosmala-no7-le-sel-de-la-terre",
      "acqua-di-parma-colonia-pura",
      "dolce-gabbana-light-blue-pour-homme-2025"
    ],
    inspiredBy: {
      name: "Dior Homme Cologne",
      short: "Dior Homme Cologne DNA"
    },
    noteMap: {
      top: ["bergamot", "lemon"],
      heart: ["grapefruit-blossom"],
      base: ["calone", "sandalwood"]
    },
  },
  {
    id: 77,
    slug: "lattafa-suqraat-edp",
    name: "Lattafa Suqraat Eau de Parfum",
    shortName: "Suqraat",
    category: "Arabian",
    image: "/products/lattafa-suqraat.png",
    sizes: { "5ml": 3.5, "10ml": 6, "20ml": 12 },
    badge: "HIDDEN GEM",
    rating: 8.5,
    ratingLabel: "Fresh Classic",
    season: "summer",
    moods: ["summer", "clean", "signature"],
    recommendations: [
      "giorgio-armani-acqua-di-gio-profondo-parfum",
      "bleu-de-chanel-edp",
      "prada-luna-rossa-ocean-edt"
    ],
    inspiredBy: {
      name: "Giorgio Armani Acqua di Giò Profumo",
      short: "Acqua di Giò Profumo DNA"
    },
    noteMap: {
      top: ["bergamot", "ginger"],
      heart: ["lavender", "violet-leaf"],
      base: ["musk", "sandalwood", "amber"]
    },
  },
  {
    id: 78,
    slug: "khadlaj-shiyaaka-snow-edp",
    name: "Khadlaj Shiyaaka Snow Eau de Parfum",
    shortName: "Shiyaaka Snow",
    category: "Arabian",
    image: "/products/khadlaj-shiyaaka-snow.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "MOST WANTED",
    rating: 8.8,
    ratingLabel: "Luxury Fresh",
    season: "summer",
    moods: ["clean", "signature", "summer"],
    recommendations: [
      "khadlaj-onyx-silver",
      "ysl-y-iced-cologne",
      "lattafa-maahir-legacy"
    ],
    inspiredBy: {
      name: "Louis Vuitton Météore",
      short: "Météore DNA"
    },
    noteMap: {
      top: ["mandarin-orange", "citrus-notes", "bergamot"],
      heart: ["neroli", "nutmeg", "pink-pepper"],
      base: ["indonesian-vetiver-oil", "cardamom"]
    },
  },
  {
    id: 79,
    slug: "french-avenue-ravine-ginger-edp",
    name: "French Avenue Ravine Ginger Extrait de Parfum",
    shortName: "Ravine Ginger",
    category: "Arabian",
    image: "/products/french-avenue-ravine-ginger.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "ARABIAN GEM",
    rating: 8.9,
    ratingLabel: "Signature Pick",
    season: "summer",
    moods: ["signature", "summer", "rich"],
    recommendations: [
      "french-avenue-pinnace-oryn",
      "khadlaj-island-dreams",
      "lattafa-dynasty"
    ],
    inspiredBy: {
      name: "Goldfield & Banks Ingenious Ginger",
      short: "Ingenious Ginger DNA"
    },
    noteMap: {
      top: ["ginger", "lemon", "bergamot"],
      heart: ["orange-blossom", "magnolia", "jasmine", "rose"],
      base: ["vanilla", "amber", "sandalwood", "cashmeran", "patchouli", "musk"]
    },
  },
  {
    id: 80,
    addedAt: "2026-09-03T00:00:00.000Z",
    slug: "lattafa-khamrah-waha-edp",
    name: "Lattafa Khamrah Waha Eau de Parfum",
    shortName: "Khamrah Waha",
    category: "Arabian",
    image: "/products/lattafa-khamrah-waha.png",
    sizes: { "5ml": 6, "10ml": 11, "20ml": 20 },
    badge: "TRENDING",
    rating: 9.0,
    ratingLabel: "Gourmand Star",
    season: "all",
    moods: ["rich", "date", "signature"],
    recommendations: [
      "bois-imperial-essential-parfums",
      "prada-luna-rossa-ocean-edt",
      "ysl-y-iced-cologne"
    ],
    inspiredBy: {
      name: "Original Lattafa creation",
      short: "Fresh Woody Aromatic DNA"
    },
    noteMap: {
      top: ["bergamot", "juniper-berries", "yuzu", "ginger"],
      heart: ["iris", "cucumber", "sage", "sea-salt-accord"],
      base: ["akigalawood", "tonka-bean", "vanilla", "musk", "ambrofix"]
    },
  },
    {
    id: 81,
    addedAt: "2026-09-03T00:00:01.000Z",
    slug: "rayhaan-nocturno-elixir",
    name: "Rayhaan Nocturno Elixir Eau de Parfum",
    shortName: "Nocturno Elixir",
    category: "Arabian",
    image: "/products/rayhaan-nocturno-elixir.png",
    sizes: { "5ml": 4.5, "10ml": 8, "20ml": 15 },
    badge: "SIGNATURE",
    rating: 8.9,
    ratingLabel: "Blue Favorite",
    season: "all",
    moods: ["clean", "signature", "date"],
    recommendations: [
      "bleu-de-chanel-edp",
      "prada-paradigme-edp",
      "ysl-myslf-edp"
    ],
    inspiredBy: {
      name: "Bleu de Chanel L’Exclusif",
      short: "Bleu de Chanel L’Exclusif DNA"
    },
    noteMap: {
      top: ["sandalwood"],
      heart: ["amber"],
      base: ["woody-notes", "labdanum"]
    },
  },
  {
    id: 82,
    addedAt: "2026-09-03T00:00:02.000Z",
    slug: "french-avenue-ravine-ice",
    name: "French Avenue Ravine Ice Extrait de Parfum",
    shortName: "Ravine Ice",
    category: "Arabian",
    image: "/products/french-avenue-ravine-ice.png",
    sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
    badge: "SUMMER HIT",
    rating: 9,
    ratingLabel: "Summer Star",
    season: "summer",
    moods: ["summer", "clean", "signature"],
    recommendations: [
      "thomas-kosmala-no7-le-sel-de-la-terre",
      "rayhaan-azul-edp",
      "dolce-gabbana-light-blue-pour-homme-2025"
    ],
    inspiredBy: {
      name: "Goldfield & Banks Pacific Rock Moss",
      short: "Pacific Rock Moss DNA"
    },
    noteMap: {
      top: ["lemon", "geranium"],
      heart: ["sage", "lavender", "sea-salt"],
      base: ["moss", "cedarwood", "ambroxan"]
    },
  },
  {
    id: 83,
    addedAt: "2026-09-03T00:00:03.000Z",
    slug: "mawj-moscow-mule",
    name: "Paris Corner Mawj Moscow Mule Eau de Parfum",
    shortName: "Mawj Moscow Mule",
    category: "Arabian",
    image: "/products/mawj-moscow-mule.png",
    sizes: { "5ml": 4, "10ml": 7, "20ml": 13 },
    badge: "FRESH DROP",
    rating: 8.8,
    ratingLabel: "Fresh Pick",
    season: "summer",
    moods: ["summer", "clean", "signature"],
    recommendations: [
      "french-avenue-ravine-ginger-edp",
      "emir-voux-zingy",
      "ysl-y-iced-cologne"
    ],
    inspiredBy: {
      name: "Kilian Blue Moon Ginger Dash",
      short: "Blue Moon Ginger Dash DNA"
    },
    noteMap: {
      top: ["lemon", "ginger", "bergamot"],
      heart: ["herbal-notes", "cypress", "mint"],
      base: ["ozonic-notes", "amber", "moss"]
    },
  },
  {
    id: 84,
    addedAt: "2026-09-03T00:00:04.000Z",
    slug: "my-geisha-jasmine-in-the-sun",
    name: "My Geisha Jasmine in the Sun Extrait de Parfum",
    shortName: "Jasmine in the Sun",
    category: "Niche",
    image: "/products/my-geisha-jasmine-in-the-sun.png",
    sizes: { "2ml": 6, "5ml": 14, "10ml": 25 },
    badge: "LUXURY PICK",
    rating: 9.1,
    ratingLabel: "Summer Bloom",
    season: "summer",
    moods: ["summer", "soft", "signature"],
    recommendations: [
      "narciso-rodriguez-poudree",
      "ysl-black-opium-le-parfum",
      "essential-parfums-nice-bergamote"
    ],
    inspiredBy: {
      name: "Original My Geisha creation",
      short: "Solar Jasmine DNA"
    },
    noteMap: {
      top: ["bergamot", "cloves", "clary-sage"],
      heart: ["jasmine", "orange-blossom", "ylang-ylang"],
      base: ["amber", "patchouli", "cedarwood", "vanilla"]
    },
  },
  {
    id: 85,
    addedAt: "2026-09-03T00:00:05.000Z",
    slug: "essential-parfums-nice-bergamote",
    name: "Essential Parfums Nice Bergamote Eau de Parfum",
    shortName: "Nice Bergamote",
    category: "Niche",
    image: "/products/essential-parfums-nice-bergamote.png",
    sizes: { "2ml": 4, "5ml": 9, "10ml": 16 },
    badge: "SUMMER HIT",
    rating: 8.9,
    ratingLabel: "Citrus Icon",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "essential-parfums-orange-x-santal",
      "acqua-di-parma-colonia-pura",
      "dolce-gabbana-light-blue-pour-homme-2025"
    ],
    inspiredBy: {
      name: "Original Essential Parfums creation",
      short: "Natural Bergamot DNA"
    },
    noteMap: {
      top: ["bergamot"],
      heart: ["jasmine", "ylang-ylang", "rose"],
      base: ["cedarwood", "tonka-bean"]
    },
  },
  {
    id: 86,
    addedAt: "2026-09-03T00:00:06.000Z",
    slug: "essential-parfums-orange-x-santal",
    name: "Essential Parfums Orange X Santal Eau de Parfum",
    shortName: "Orange X Santal",
    category: "Niche",
    image: "/products/essential-parfums-orange-x-santal.png",
    sizes: { "2ml": 4, "5ml": 9, "10ml": 16 },
    badge: "EDITOR'S CHOICE",
    rating: 9,
    ratingLabel: "Modern Niche",
    season: "all",
    moods: ["signature", "clean", "soft"],
    recommendations: [
      "essential-parfums-nice-bergamote",
      "terre-d-hermes-edt",
      "bois-imperial-essential-parfums"
    ],
    inspiredBy: {
      name: "Original Essential Parfums creation",
      short: "Orange Sandalwood DNA"
    },
    noteMap: {
      top: ["bitter-orange", "orange"],
      heart: ["basil", "cypress"],
      base: ["oakmoss", "sandalwood"]
    },
  },
  {
  id: 87,
  addedAt: "2026-09-03T00:00:07.000Z",
  slug: "armaf-club-de-nuit-intense-overdose",
  name: "Armaf Club de Nuit Intense Overdose Eau de Parfum",
  modalName: "Armaf Club de Nuit Intense Overdose EDP",
  shortName: "CDN Intense Overdose",
  category: "Arabian",
  image: "/products/armaf-club-de-nuit-intense-overdose.png",
  sizes: { "5ml": 6, "10ml": 11, "20ml": 20 },
  badge: "TRENDING",
  rating: 9.0,
  ratingLabel: "New Icon",
  season: "all",
  moods: ["signature", "rich", "date"],
  recommendations: [
    "armaf-club-de-nuit-precieux-i",
    "afnan-supremacy-collectors-edition",
    "rasasi-hawas-black"
  ],
  inspiredBy: {
    name: "Original Armaf creation",
    short: "Intense Overdose DNA"
  },
  noteMap: {
    top: ["bergamot", "mandarin", "pineapple", "crystal-notes"],
    heart: ["oakmoss", "vanilla-flower", "plum"],
    base: ["amber", "patchouli", "tonka-bean", "powdery-notes"]
  },
},
{
  id: 88,
  addedAt: "2026-09-03T00:00:08.000Z",
  slug: "gisada-luxury-collection-royal",
  name: "Gisada Luxury Collection Royal Parfum",
  shortName: "Gisada Royal",
  category: "Niche",
  image: "/products/gisada-luxury-collection-royal.png",
  sizes: { "2ml": 9, "5ml": 20, "10ml": 36 },
  badge: "PLAYNICE PICK",
  rating: 8.7,
  ratingLabel: "Luxury Pick",
  season: "all",
  moods: ["rich", "date", "signature"],
  recommendations: [
    "givenchy-gentleman-reserve-privee",
    "tom-ford-noir-extreme",
    "swiss-arabian-tobacco-01"
  ],
  inspiredBy: {
    name: "Original Gisada creation",
    short: "Floral Leather Oud DNA"
  },
  noteMap: {
    top: ["leather", "jasmine"],
    heart: ["freesia", "violet", "oud"],
    base: ["amber", "musk", "vanilla"]
  },
},
{
  id: 89,
  addedAt: "2026-09-03T00:00:09.000Z",
  slug: "swiss-arabian-musk-01",
  name: "Swiss Arabian Musk 01 Extrait de Parfum",
  shortName: "Musk 01",
  category: "Arabian",
  image: "/products/swiss-arabian-musk-01.png",
  sizes: { "2ml": 5, "5ml": 12, "10ml": 21.5 },
  badge: "EDITOR'S CHOICE",
  rating: 8.6,
  ratingLabel: "Clean Luxury",
  season: "all",
  moods: ["soft", "clean", "signature"],
  recommendations: [
    "narciso-rodriguez-poudree",
    "narciso-rodriguez-for-him-bleu-noir-edp",
    "acqua-di-parma-colonia-pura"
  ],
  inspiredBy: {
    name: "Original Swiss Arabian creation",
    short: "Floral Musk DNA"
  },
  noteMap: {
    top: ["bergamot", "pink-pepper", "elemi"],
    heart: ["orange-blossom", "lily", "musk"],
    base: ["musk", "tonka-bean", "vanilla", "sandalwood"]
  },
},
{
  id: 90,
  addedAt: "2026-09-03T00:00:10.000Z",
  slug: "afnan-turathi-electric",
  name: "Afnan Turathi Electric Eau de Parfum",
  shortName: "Turathi Electric",
  category: "Arabian",
  image: "/products/afnan-turathi-electric.png",
  sizes: { "5ml": 5, "10ml": 9, "20ml": 17 },
  badge: "CROWD FAVORITE",
  rating: 8.8,
  ratingLabel: "Fresh Favorite",
  season: "summer",
  moods: ["clean", "summer", "signature"],
  recommendations: [
    "rayhaan-pacific-aura",
    "french-avenue-pinnace-oryn",
    "afnan-turathi-blue"
  ],
  inspiredBy: {
    name: "Ex Nihilo Blue Talisman",
    short: "Blue Talisman DNA"
  },
  noteMap: {
    top: ["bergamot", "pink-grapefruit", "pear", "mandarin"],
    heart: ["apple", "cedarwood", "orange-blossom"],
    base: ["vanilla", "amber", "musk", "ambroxan"]
  },
},

{
  id: 91,
  addedAt: "2026-09-03T00:00:11.000Z",
  slug: "jil-sander-sun-edt",
  name: "Jil Sander Sun Eau de Toilette",
  shortName: "Jil Sander Sun",
  category: "Designer",
  image: "/products/jil-sander-sun-edt.png",
  sizes: { "2ml": 2.5, "5ml": 6, "10ml": 11 },
  badge: "BESTSELLER",
  rating: 8.2,
  ratingLabel: "Timeless Favorite",
  season: "summer",
  moods: ["soft", "summer", "rich"],
  recommendations: [
    "narciso-rodriguez-poudree",
    "my-geisha-jasmine-in-the-sun",
    "essential-parfums-orange-x-santal"
  ],
  inspiredBy: {
    name: "Original Jil Sander creation",
    short: "Solar Floral Vanilla DNA"
  },
  noteMap: {
    top: ["orange-blossom", "lemon", "bergamot", "black-currant", "rosewood"],
    heart: ["ylang-ylang", "heliotrope", "carnation", "orris", "rose"],
    base: ["vanilla", "sandalwood", "amber", "tonka-bean", "musk"]
  },
},

{
  id: 92,
  addedAt: "2026-09-03T00:00:12.000Z",
  slug: "mancera-cosmic-pepper",
  name: "Mancera Cosmic Pepper Eau de Parfum",
  shortName: "Cosmic Pepper",
  category: "Niche",
  image: "/products/mancera-cosmic-pepper.png",
  sizes: { "2ml": 5, "5ml": 11, "10ml": 20 },
  badge: "LUXURY PICK",
  rating: 8.8,
  ratingLabel: "Spicy Niche",
  season: "all",
  moods: ["signature", "date", "rich"],
  recommendations: [
    "bvlgari-man-in-black-edp",
    "bois-imperial-essential-parfums",
    "prada-paradigme-edp"
  ],
  inspiredBy: {
    name: "Original Mancera creation",
    short: "Pepper Woody DNA"
  },
  noteMap: {
    top: ["pink-pepper", "black-pepper", "lemon", "mandarin", "clary-sage"],
    heart: ["black-pepper", "damask-rose", "oud"],
    base: ["tonka-bean", "amber", "oakmoss", "white-musk", "labdanum"]
  },
},

{
  id: 93,
  addedAt: "2026-09-03T00:00:13.000Z",
  slug: "thomas-kosmala-no-4-apres-lamour",
  name: "Thomas Kosmala No. 4 Après l'Amour Eau de Parfum",
  modalName: "Thomas Kosmala No. 4 Après l'Amour EDP",
  shortName: "No. 4 Après l'Amour",
  category: "Niche",
  image: "/products/thomas-kosmala-no-4-apres-lamour.png",
  sizes: { "2ml": 6.5, "5ml": 15, "10ml": 27 },
  badge: "LUXURY PICK",
  rating: 9.0,
  ratingLabel: "Signature Favorite",
  season: "all",
  moods: ["signature", "date", "clean"],
  recommendations: [
    "bois-imperial-essential-parfums",
    "mancera-cosmic-pepper",
    "thomas-kosmala-no7-le-sel-de-la-terre"
  ],
  inspiredBy: {
    name: "Original Thomas Kosmala creation",
    short: "Amber Musk DNA"
  },
  noteMap: {
    top: ["bitter-orange", "lemon-zest"],
    heart: ["aromatic-notes", "fresh-spices"],
    base: ["dry-woods", "amber", "musk"]
  },
},

{
  id: 94,
  addedAt: "2026-09-03T00:00:14.000Z",
  slug: "thomas-kosmala-no-1-tonic-blanc",
  name: "Thomas Kosmala No. 1 Tonic Blanc Eau de Parfum",
  modalName: "Thomas Kosmala No. 1 Tonic Blanc EDP",
  shortName: "No. 1 Tonic Blanc",
  category: "Niche",
  image: "/products/thomas-kosmala-no-1-tonic-blanc.png",
  sizes: { "2ml": 6.5, "5ml": 15, "10ml": 27 },
  badge: "PLAYNICE PICK",
  rating: 8.7,
  ratingLabel: "Fresh Niche",
  season: "summer",
  moods: ["clean", "summer", "soft"],
  recommendations: [
    "essential-parfums-nice-bergamote",
    "acqua-di-parma-colonia-essenza",
    "acqua-di-parma-colonia-pura"
  ],
  inspiredBy: {
    name: "Original Thomas Kosmala creation",
    short: "Neroli Citrus DNA"
  },
  noteMap: {
    top: ["bergamot", "mandarin", "orange", "neroli"],
    heart: ["orange-blossom", "bergamot-blossom", "mock-orange"],
    base: ["oakmoss", "sandalwood", "cedarwood", "musk"]
  },
},

{
  id: 95,
  addedAt: "2026-09-03T00:00:15.000Z",
  slug: "narciso-rodriguez-for-him-bleu-noir-extreme-edt",
  name: "Narciso Rodriguez for Him Bleu Noir Eau de Toilette Extreme",
  modalName: "Narciso Rodriguez for Him Bleu Noir Extreme",
  shortName: "Bleu Noir Extreme",
  category: "Designer",
  image: "/products/narciso-rodriguez-bleu-noir-extreme-edt.png",
  sizes: { "2ml": 4.5, "5ml": 10, "10ml": 18 },
  badge: "PLAYNICE PICK",
  rating: 8.5,
  ratingLabel: "Fresh Dark",
  season: "summer",
  moods: ["clean", "summer", "signature"],
  recommendations: [
    "narciso-rodriguez-for-him-bleu-noir-edp",
    "calvin-klein-defy-edt",
    "bleu-de-chanel-edp"
  ],
  inspiredBy: {
    name: "Original Narciso Rodriguez creation",
    short: "Icy Musk Woods DNA"
  },
  noteMap: {
    top: ["green-mandarin", "basil", "citruses", "ice-accord"],
    heart: ["musk"],
    base: ["blue-cedar", "black-ebony", "labdanum"]
  },
},
  {
    id: 96,
    addedAt: "2026-09-04T00:07:36.810Z",
    slug: "thomas-kosmala-no-8-tonic-vert",
    name: "Thomas Kosmala No. 8 Tonic Vert Eau de Parfum",
    modalName: "Thomas Kosmala No. 8 Tonic Vert EDP",
    shortName: "No. 8 Tonic Vert",
    category: "Niche",
    image: "/products/thomas-kosmala-no-8-tonic-vert.webp",
    sizes: { "2ml": 6.5, "5ml": 15, "10ml": 27 },
    badge: "PLAYNICE PICK",
    rating: 8.2,
    ratingLabel: "Fresh Pick",
    season: "summer",
    moods: ["clean", "summer", "signature"],
    recommendations: [
      "thomas-kosmala-no-1-tonic-blanc",
      "essential-parfums-nice-bergamote",
      "essential-parfums-orange-x-santal"
    ],
    inspiredBy: {
      name: "Original Thomas Kosmala creation",
      short: "Green Citrus Aromatic DNA"
    },
    noteMap: {
      top: ["bergamot","lemon","mandarin","lime"],
      heart: ["mint","geranium","pomelo"],
      base: ["vetiver","musk","oakmoss"]
    }
  },
  {
    id: 97,
    addedAt: "2026-09-07T20:55:04.718Z",
    slug: "christian-dior-sauvage-edp",
    name: "Christian Dior Sauvage Eau de Parfum",
    modalName: "Christian Dior Sauvage EDP",
    shortName: "Sauvage EDP",
    category: "Designer",
    image: "/products/christian-dior-sauvage-edp.png",
    sizes: {"2ml": 5,"5ml": 12,"10ml": 21},
    badge: "ICONIC",
    rating: 8.8,
    ratingLabel: "Iconic Pick",
    season: "all",
    moods: ["clean","signature","date"],
    recommendations: ["bleu-de-chanel-edp","ysl-myslf-edp","prada-luna-rossa-ocean-edt"],
    inspiredBy: {
      name: "Original Christian Dior creation",
      short: "Sauvage DNA"
    },
    noteMap: {
      top: ["bergamot"],
      heart: ["sichuan-pepper","lavender","star-anise"],
      base: ["vanilla","ambroxan"]
    }
  },
  {
    id: 98,
    addedAt: "2026-09-07T23:22:38.855Z",
    slug: "nishane-hacivat-x",
    name: "Nishane Hacivat X Extrait de Parfum",
    modalName: "Nishane Hacivat X Extrait de Parfum",
    shortName: "Hacivat X",
    category: "Niche",
    image: "/products/nishane-hacivat-x.png",
    sizes: {"2ml": 9,"5ml": 21,"10ml": 39},
    badge: "LUXURY PICK",
    rating: 9.2,
    ratingLabel: "Premium Pick",
    season: "all",
    moods: ["clean","rich","signature"],
    recommendations: ["creed-aventus-cologne","mancera-cedrat-boise","bois-imperial-essential-parfums"],
    inspiredBy: {
      name: "Original Nishane creation",
      short: "Hacivat X DNA"
    },
    noteMap: {
      top: ["bergamot","pineapple","pink-pepper"],
      heart: ["lime","jasmine","orange-blossom"],
      base: ["patchouli","cedarwood","vetiver"]
    }
  },
  {
    id: 99,
    addedAt: "2026-09-08T14:04:32.365Z",
    slug: "yves-saint-laurent-la-nuit-de-lhomme-edt",
    name: "Yves Saint Laurent La Nuit de L'Homme Eau de Toilette",
    modalName: "Yves Saint Laurent La Nuit de L'Homme EDT",
    shortName: "La Nuit de L'Homme",
    category: "Designer",
    image: "/products/yves-saint-laurent-la-nuit-de-lhomme-edt.png",
    sizes: {"2ml":4.5,"5ml":10,"10ml":18},
    badge: "DATE NIGHT",
    rating: 8.8,
    ratingLabel: "Iconic Pick",
    season: "all",
    moods: ["date","rich","soft"],
    recommendations: ["dolce-gabbana-the-one-for-men-edt","boss-the-scent-le-parfum","givenchy-gentleman-reserve-privee"],
    inspiredBy: {
      name: "Original Yves Saint Laurent creation",
      short: "Cardamom Aromatic Woods DNA"
    },
    noteMap: {
      top: ["cardamom","bergamot"],
      heart: ["lavender","black-pepper","cedarwood"],
      base: ["tonka-bean","vetiver"]
    }
  },
  {
    id: 100,
    addedAt: "2026-09-08T15:04:31.996Z",
    slug: "tom-ford-ombre-leather-parfum",
    name: "Tom Ford Ombré Leather Parfum",
    modalName: "Tom Ford Ombré Leather Parfum",
    shortName: "Ombré Leather Parfum",
    milestoneBadge: 100,
    category: "Designer",
    image: "/products/tom-ford-ombre-leather-parfum.png",
    sizes: {"2ml": 9,"5ml": 20,"10ml": 36},
    badge: "LEATHER ICON",
    rating: 9.2,
    ratingLabel: "Iconic Pick",
    season: "all",
    moods: ["date","rich","signature"],
    recommendations: ["givenchy-gentleman-reserve-privee","boss-the-scent-le-parfum","bvlgari-man-in-black-edp"],
    inspiredBy: {
      name: "Original Tom Ford creation",
      short: "Leather Floral Woods DNA"
    },
    noteMap: {
      top: ["violet-leaf","cedarwood"],
      heart: ["jasmine-sambac","orris"],
      base: ["leather","woody-notes","tobacco"]
    }
  },
  {
    id: 101,
    addedAt: "2026-09-12T23:53:42.853Z",
    slug: "arabiyat-prestige-al-noor",
    name: "Arabiyat Prestige Al Noor Eau De Parfum",
    modalName: "Arabiyat Prestige Al Noor Eau De Parfum",
    shortName: "Al Noor",
    category: "Arabian",
    image: "/products/arabiyat-prestige-al-noor.png",
    sizes: {"5ml":5,"10ml":9,"20ml":17},
    badge: "HIDDEN GEM",
    rating: 8.3,
    ratingLabel: "Popular Pick",
    season: "winter",
    moods: ["rich","date","signature"],
    recommendations: ["lattafa-asad-elixir","rayhaan-nocturno-elixir","arabiyat-prestige-fahad-gaze"],
    inspiredBy: {
      name: "BDK Gris Charnel",
      short: "Gris Charnel"
    },
    noteMap: {
      top: ["cardamom","nutmeg","saffron"],
      heart: ["fig","iris","labdanum","vetiver"],
      base: ["leather","tonka-bean","patchouli","vanilla"]
    }
  },
  {
    id: 102,
    addedAt: "2026-09-18T19:38:55.539Z",
    slug: "rayhaan-elixir-eau-de-parfum",
    name: "Rayhaan Elixir Eau de Parfum",
    modalName: "Rayhaan Elixir EDP",
    shortName: "Rayhaan Elixir",
    category: "Arabian",
    image: "/products/rayhaan-elixir-eau-de-parfum.png",
    sizes: {"5ml":4,"10ml":7,"20ml":13},
    badge: "CROWD FAVORITE",
    rating: 8.6,
    ratingLabel: "Audience Favorite",
    season: "all",
    moods: ["date","rich","signature"],
    recommendations: ["yves-saint-laurent-la-nuit-de-lhomme-edt","lattafa-asad-elixir","boss-the-scent-le-parfum"],
    inspiredBy: {
      name: "Jean Paul Gaultier Le Male Elixir",
      short: "Le Male Elixir DNA"
    },
    noteMap: {
      top: ["bergamot","mint"],
      heart: ["lavender","benzoin"],
      base: ["vanilla","tonka-bean"]
    }
  },
  {
    id: 103,
    addedAt: "2026-09-18T22:36:17.856Z",
    slug: "jil-sander-sun-men-eau-de-toilette",
    name: "Jil Sander Sun Men Eau de Toilette",
    modalName: "Jil Sander Sun Men EDT",
    shortName: "Sun Men",
    category: "Designer",
    image: "/products/jil-sander-sun-men-eau-de-toilette.png",
    sizes: {"2ml":3,"5ml":6.5,"10ml":12},
    badge: "HIDDEN GEM",
    rating: 8,
    ratingLabel: "Summer Classic",
    season: "all",
    moods: ["clean","summer","soft"],
    recommendations: ["jil-sander-sun-edt","versace-man-eau-fraiche","essential-parfums-nice-bergamote"],
    inspiredBy: {
      name: "Original Jil Sander creation",
      short: "Summer Aromatic DNA"
    },
    noteMap: {
      top: ["bergamot","rosemary"],
      heart: ["cardamom","nutmeg"],
      base: ["musk","sandalwood"]
    }
  },
  {
    id: 104,
    addedAt: "2026-09-21T15:07:27.527Z",
    slug: "my-geisha-unseen-extrait-de-parfum",
    name: "My Geisha Unseen Extrait de Parfum",
    modalName: "My Geisha Unseen Extrait",
    shortName: "Unseen",
    category: "Niche",
    image: "/products/my-geisha-unseen-extrait-de-parfum.png",
    sizes: {"2ml":7,"5ml":16,"10ml":29},
    badge: "LUXURY PICK",
    rating: 9.1,
    ratingLabel: "Rich Gourmand",
    season: "winter",
    moods: ["rich","date","signature"],
    recommendations: ["givenchy-gentleman-reserve-privee","tom-ford-noir-extreme","swiss-arabian-tobacco-01"],
    inspiredBy: {
      name: "Original My Geisha creation",
      short: "Oriental Gourmand DNA"
    },
    noteMap: {
      top: ["cognac","caramel","tobacco","bergamot"],
      heart: ["dates","praline","tuberose","mahonial"],
      base: ["vanilla","tonka-bean","amberwood","benzoin","oud"]
    }
  },
  {
    id: 105,
    addedAt: "2026-10-01T19:11:15.170Z",
    slug: "nishane-hundred-silent-ways-x",
    name: "Nishane Hundred Silent Ways X Extrait de Parfum",
    modalName: "Nishane Hundred Silent Ways X Extrait",
    shortName: "Hundred Silent Ways X",
    category: "Niche",
    image: "/products/nishane-hundred-silent-ways-x.png",
    sizes: {"2ml": 9,"5ml": 21,"10ml": 39},
    badge: "LUXURY PICK",
    rating: 8.9,
    ratingLabel: "Niche Pick",
    season: "winter",
    moods: ["elegant","date","rich"],
    recommendations: ["ysl-black-opium-le-parfum","my-geisha-unseen-extrait-de-parfum","gisada-luxury-collection-royal"],
    inspiredBy: {
      name: "Original Nishane creation",
      short: "Nishane original"
    },
    noteMap: {
      top: ["tuberose","mandarin","peach"],
      heart: ["gardenia","orris","jasmine","heliotrope"],
      base: ["vanilla","leather","patchouli"]
    }
  },
  {
    id: 106,
    addedAt: "2026-10-08T20:34:58.953Z",
    slug: "french-avenue-spectre-ghost",
    name: "French Avenue Spectre Ghost Eau de Parfum",
    modalName: "French Avenue Spectre Ghost EDP",
    shortName: "Spectre Ghost",
    category: "Arabian",
    image: "/products/french-avenue-spectre-ghost.png",
    sizes: {"5ml":6,"10ml":11,"20ml":20},
    badge: "ARABIAN GEM",
    rating: 8.2,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["date","rich","signature"],
    recommendations: ["lattafa-khamrah-qahwa","tom-ford-noir-extreme","french-avenue-vulcan-sable"],
    inspiredBy: {
      name: "Nishane Ani",
      short: "Ani DNA"
    },
    noteMap: {
      top: ["ginger","bergamot","pink-pepper"],
      heart: ["cardamom","black-currant","rose"],
      base: ["vanilla","sandalwood","benzoin"]
    }
  },
  {
    id: 107,
    addedAt: "2026-10-08T20:47:56.016Z",
    slug: "maison-alhambra-jean-lowe-verde-aura",
    name: "Maison Alhambra Jean Lowe Verde Aura Eau de Parfum",
    modalName: "Maison Alhambra Jean Lowe Verde Aura EDP",
    shortName: "Jean Lowe Verde Aura",
    category: "Arabian",
    image: "/products/maison-alhambra-jean-lowe-verde-aura.png",
    sizes: {"5ml":4.5,"10ml":8,"20ml":15},
    badge: "PLAYNICE PICK",
    rating: 8.2,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean","summer","casual"],
    recommendations: ["thomas-kosmala-no-8-tonic-vert","essential-parfums-nice-bergamote","arabiyat-prestige-marwa"],
    inspiredBy: {
      name: "Louis Vuitton Cactus Garden",
      short: "Cactus Garden DNA"
    },
    noteMap: {
      top: ["citron","mint","black-currant"],
      heart: ["basil","apricot","carrot-seeds"],
      base: ["fig","dates","ambrette"]
    }
  },
  {
    id: 108,
    addedAt: "2026-10-08T21:50:05.787Z",
    slug: "french-avenue-imperial-ocean",
    name: "French Avenue Imperial Ocean Eau de Parfum",
    modalName: "French Avenue Imperial Ocean EDP",
    shortName: "Imperial Ocean",
    category: "Arabian",
    image: "/products/french-avenue-imperial-ocean.png",
    sizes: {"5ml":4.5,"10ml":8,"20ml":15},
    badge: "FRESH DROP",
    rating: 8.2,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean","summer","signature"],
    recommendations: ["thomas-kosmala-no7-le-sel-de-la-terre","giorgio-armani-acqua-di-gio-profondo-parfum","rayhaan-aquatica"],
    inspiredBy: {
      name: "Issey Miyake Le Sel d'Issey",
      short: "Le Sel d'Issey DNA"
    },
    noteMap: {
      top: ["sea-salt","ginger","bergamot"],
      heart: ["vetiver","seaweed","lily-of-the-valley"],
      base: ["ambergris","cedarwood"]
    }
  },
  {
    id: 109,
    addedAt: "2026-10-08T22:17:52.844Z",
    slug: "armaf-club-de-nuit-milestone",
    name: "Armaf Club de Nuit Milestone Eau de Parfum",
    modalName: "Armaf Club de Nuit Milestone EDP",
    shortName: "CDN Milestone",
    category: "Arabian",
    image: "/products/armaf-club-de-nuit-milestone.png",
    sizes: {"5ml":5,"10ml":9,"20ml":17},
    badge: "CROWD FAVORITE",
    rating: 8.3,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["summer","clean","signature"],
    recommendations: ["armaf-club-de-nuit-sillage","thomas-kosmala-no7-le-sel-de-la-terre","rasasi-hawas-ice"],
    inspiredBy: {
      name: "Creed Millésime Impérial",
      short: "Millésime Impérial DNA"
    },
    noteMap: {
      top: ["bergamot","red-fruits","marine-notes"],
      heart: ["violet","sandalwood","white-woods"],
      base: ["vetiver","musk","ambroxan"]
    }
  },
  {
    id: 110,
    addedAt: "2026-10-12T22:39:54.934Z",
    slug: "armaf-club-de-nuit-maleka",
    name: "Armaf Club de Nuit Maleka Eau de Parfum",
    modalName: "Armaf Club de Nuit Maleka EDP",
    shortName: "CDN Maleka",
    category: "Arabian",
    image: "/products/armaf-club-de-nuit-maleka.png",
    sizes: {"5ml":5,"10ml":9,"20ml":17},
    badge: "SIGNATURE",
    rating: 8.2,
    ratingLabel: "Well Loved",
    season: "all",
    moods: ["date","rich","signature"],
    recommendations: ["narciso-rodriguez-poudree","nishane-hundred-silent-ways-x","ysl-black-opium-le-parfum"],
    inspiredBy: {
      name: "Original Armaf creation",
      short: "Original floral-fruity DNA"
    },
    noteMap: {
      top: ["lychee","bergamot","pink-pepper"],
      heart: ["orris"],
      base: ["praline","sandalwood","ambroxan"]
    }
  },
  {
    id: 111,
    addedAt: "2026-10-13T21:47:52.186Z",
    slug: "armani-i-will",
    name: "Giorgio Armani I Will Eau de Parfum",
    modalName: "Giorgio Armani I Will EDP",
    shortName: "Armani I Will",
    category: "Designer",
    image: "/products/armani-i-will.png",
    sizes: {"2ml":6,"5ml":14,"10ml":25},
    badge: "TRENDING",
    rating: 8.6,
    ratingLabel: "Well Loved",
    season: "all",
    moods: ["date","rich","signature"],
    recommendations: ["tom-ford-noir-extreme","tom-ford-ombre-leather-parfum","christian-dior-sauvage-edp"],
    inspiredBy: {
      name: "Original Armani creation",
      short: "Original Armani DNA"
    },
    noteMap: {
      top: ["bergamot","cardamom"],
      heart: ["lavender","violet-leaf","sage"],
      base: ["vanilla","leather","woody-notes","patchouli"]
    }
  },
  {
    id: 112,
    addedAt: "2026-10-22T07:31:30.859Z",
    slug: "bujairami-too-damn-good",
    name: "Bujairami Too Damn Good Extrait de Parfum",
    modalName: "Bujairami Too Damn Good Extrait",
    shortName: "Too Damn Good",
    category: "Niche",
    image: "/products/bujairami-too-damn-good.png",
    sizes: {"5ml":6.5,"10ml":12,"20ml":22},
    badge: "EDITOR'S CHOICE",
    rating: 8.5,
    ratingLabel: "Well Loved",
    season: "all",
    moods: ["date","clean","signature"],
    recommendations: ["essential-parfums-orange-x-santal","nishane-hundred-silent-ways-x","essential-parfums-nice-bergamote"],
    inspiredBy: {
      name: "Byredo Bal d'Afrique Absolu",
      short: "Bal d'Afrique Absolu DNA"
    },
    noteMap: {
      top: ["black-currant","bergamot","lemon"],
      heart: ["praline","musk","violet"],
      base: ["black-amber","vetiver","cedarwood"]
    }
  },
  {
    id: 113,
    addedAt: "2026-10-22T07:42:44.670Z",
    slug: "bujairami-hectic",
    name: "Bujairami Hectic Extrait de Parfum",
    modalName: "Bujairami Hectic Extrait",
    shortName: "Hectic",
    category: "Niche",
    image: "/products/bujairami-hectic.png",
    sizes: {"5ml":6.5,"10ml":12,"20ml":22},
    badge: "CROWD FAVORITE",
    rating: 8.5,
    ratingLabel: "Well Loved",
    season: "summer",
    moods: ["clean","summer","signature"],
    recommendations: ["essential-parfums-nice-bergamote","essential-parfums-orange-x-santal","armaf-club-de-nuit-sillage"],
    inspiredBy: {
      name: "Louis Vuitton Imagination",
      short: "Imagination DNA"
    },
    noteMap: {
      top: ["citron","calabrian-bergamot","orange"],
      heart: ["ginger","cinnamon","neroli"],
      base: ["black-tea","ambroxan","guaiac-wood","olibanum"]
    }
  },
  {
    id: 114,
    addedAt: "2026-11-05T19:37:02.487Z",
    slug: "xerjoff-naxos",
    name: "Xerjoff Naxos Eau de Parfum",
    modalName: "Xerjoff Naxos EDP",
    shortName: "Xerjoff Naxos",
    category: "Niche",
    image: "/products/xerjoff-naxos.png",
    sizes: {"2ml":9,"5ml":20,"10ml":36},
    badge: "LUXURY PICK",
    rating: 9.2,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["date","rich","signature"],
    recommendations: ["tom-ford-noir-extreme","swiss-arabian-tobacco-01","lattafa-khamrah-qahwa"],
    inspiredBy: {
      name: "Original Xerjoff creation",
      short: "Original Xerjoff DNA"
    },
    noteMap: {
      top: ["lemon","bergamot","lavender","olibanum"],
      heart: ["jasmine-sambac","honey","cinnamon","cashmere"],
      base: ["vanilla","tobacco-leaf","tonka-bean"]
    }
  },
  {
    id: 115,
    addedAt: "2026-11-08T14:26:02.414Z",
    slug: "dolce-gabbana-the-one-for-men-edp",
    name: "Dolce & Gabbana The One for Men Eau de Parfum (2025)",
    modalName: "Dolce & Gabbana The One for Men EDP (2025)",
    shortName: "D&G The One EDP (2025)",
    category: "Designer",
    image: "/products/dolce-gabbana-the-one-for-men-edp.png",
    sizes: {"2ml":4,"5ml":9,"10ml":16},
    badge: "DATE NIGHT",
    rating: 8.7,
    ratingLabel: "Well Loved",
    season: "winter",
    moods: ["date","rich","signature"],
    recommendations: ["dolce-gabbana-the-one-for-men-edt","tom-ford-noir-extreme","givenchy-gentleman-reserve-privee"],
    inspiredBy: {
      name: "Original Dolce & Gabbana creation",
      short: "Original The One DNA"
    },
    noteMap: {
      top: ["tarocco-orange","grapefruit","cardamom"],
      heart: ["clary-sage","geranium","patchouli"],
      base: ["tobacco","amber","cedarwood"]
    }
  },
  {
    id: 116,
    addedAt: "2026-11-15T16:45:07.559Z",
    slug: "thomas-kosmala-no-10-desir-du-coeur",
    name: "Thomas Kosmala No. 10 Désir du Coeur Eau de Parfum",
    modalName: "Thomas Kosmala No. 10 Désir du Coeur EDP",
    shortName: "No. 10 Désir du Coeur",
    category: "Niche",
    image: "/products/thomas-kosmala-no-10-desir-du-coeur.png",
    sizes: {"2ml":6.5,"5ml":15,"10ml":27},
    badge: "SIGNATURE",
    rating: 8.8,
    ratingLabel: "PlayNice Selection",
    season: "all",
    moods: ["date","rich","signature"],
    recommendations: ["thomas-kosmala-no-4-apres-lamour","swiss-arabian-musk-01","mancera-cosmic-pepper"],
    inspiredBy: {
      name: "Original Thomas Kosmala creation",
      short: "Original amber-musk creation"
    },
    noteMap: {
      top: ["lemon-zest"],
      heart: ["aromatic-notes","spices"],
      base: ["musk","amber"]
    }
  },
  {
    id: 117,
    addedAt: "2026-11-17T19:49:01.118Z",
    slug: "armaf-club-de-nuit-elite",
    name: "Armaf Club de Nuit Elite Eau de Parfum",
    modalName: "Armaf Club de Nuit Elite EDP",
    shortName: "CDN Elite",
    category: "Arabian",
    image: "/products/armaf-club-de-nuit-elite.png",
    sizes: {"5ml":6,"10ml":11,"20ml":20},
    badge: "FRESH DROP",
    rating: 8.2,
    ratingLabel: "PlayNice Pick",
    season: "all",
    moods: ["clean","casual","signature"],
    recommendations: ["armaf-club-de-nuit-sillage","arabiyat-prestige-marwa","bois-imperial-essential-parfums"],
    inspiredBy: {
      name: "Creed Wild Vetiver",
      short: "Wild Vetiver DNA"},
    noteMap: {
      top: ["green-tea","bergamot","apple","sichuan-pepper","pink-pepper"],
      heart: ["may-rose","black-currant","aromatic-notes","geranium"],
      base: ["vetiver","musk","cedarwood","cashmeran","amber"]
    }
  },
  {
    id: 118,
    addedAt: "2026-11-17T23:03:08.437Z",
    slug: "rayhaan-vantage",
    name: "Rayhaan Vantage Eau de Parfum",
    modalName: "Rayhaan Vantage EDP",
    shortName: "Vantage",
    category: "Arabian",
    image: "/products/rayhaan-vantage.png",
    sizes: {"5ml":5,"10ml":9,"20ml":17},
    badge: "HIDDEN GEM",
    rating: 8.2,
    ratingLabel: "PlayNice Pick",
    season: "winter",
    moods: ["rich","date","signature"],
    recommendations: ["lattafa-asad-elixir","bois-imperial-essential-parfums","chopard-oud-malaki"],
    inspiredBy: {
      name: "Amouage Decision",
      short: "Decision DNA"
    },
    noteMap: {
      top: ["cardamom","bergamot","pink-pepper"],
      heart: ["olibanum","myrrh","juniper-berries"],
      base: ["vanilla","cedarwood","patchouli"]
    }
  },
  {
    id: 119,
    addedAt: "2026-11-19T07:02:44.246Z",
    slug: "khadlaj-shiyaaka-sky",
    name: "Khadlaj Shiyaaka Sky Eau de Parfum",
    modalName: "Khadlaj Shiyaaka Sky EDP",
    shortName: "Shiyaaka Sky",
    category: "Arabian",
    image: "/products/khadlaj-shiyaaka-sky.png",
    sizes: {"5ml":4,"10ml":7,"20ml":13},
    badge: "FRESH DROP",
    rating: 8.2,
    ratingLabel: "PlayNice Pick",
    season: "summer",
    moods: ["clean","casual","summer"],
    recommendations: ["arabiyat-prestige-marwa","acqua-di-parma-colonia-pura","calvin-klein-defy-edt"],
    inspiredBy: {
      name: "Guerlain Herbes Troublantes",
      short: "Herbes Troublantes DNA"
    },
    noteMap: {
      top: ["bergamot","mandarin","verbena"],
      heart: ["neroli","geranium","orange-blossom","green-notes"],
      base: ["ambroxan","vetiver","musk","sandalwood"]
    }
  },
  {
    id: 120,
    addedAt: "2026-11-19T07:20:47.993Z",
    slug: "khadlaj-island-sun",
    name: "Khadlaj Island Sun Extrait de Parfum",
    modalName: "Khadlaj Island Sun Extrait",
    shortName: "Island Sun",
    category: "Arabian",
    image: "/products/khadlaj-island-sun.png",
    sizes: {"5ml":5,"10ml":9,"20ml":17},
    badge: "SUMMER HIT",
    rating: 8,
    ratingLabel: "New Arrival",
    season: "summer",
    moods: ["summer","casual","signature"],
    recommendations: ["rayhaan-pacific-aura","jean-paul-gaultier-le-beau-edt","khadlaj-island-dreams"],
    inspiredBy: {
      name: "Original Khadlaj creation",
      short: "Tropical Fruity Woody DNA"
    },
    noteMap: {
      top: ["mango","coconut","lime","lemon"],
      heart: ["pink-pepper","jasmine","orange-blossom"],
      base: ["musk","tonka-bean","woody-notes"]
    }
  },
  {
    id: 121,
    addedAt: "2026-11-21T20:32:01.861Z",
    slug: "goldfield-banks-ingenious-ginger",
    name: "Goldfield & Banks Ingenious Ginger Eau de Parfum",
    modalName: "Goldfield & Banks Ingenious Ginger EDP",
    shortName: "Ingenious Ginger",
    category: "Niche",
    image: "/products/goldfield-banks-ingenious-ginger.png",
    sizes: {"2ml":6.5,"5ml":15,"10ml":27},
    badge: "TOP RATED",
    rating: 8.8,
    ratingLabel: "PlayNice Pick",
    season: "all",
    moods: ["clean","summer","signature"],
    recommendations: ["french-avenue-ravine-ginger-edp","mawj-moscow-mule","essential-parfums-nice-bergamote"],
    inspiredBy: {
      name: "Original Goldfield & Banks creation",
      short: "Australian Ginger Floral Amber DNA"
    },
    noteMap: {
      top: ["ginger","mandarin","bergamot"],
      heart: ["magnolia","neroli"],
      base: ["amber","sandalwood","vanilla"]
    }
  },
  {
    id: 122,
    addedAt: "2026-11-23T22:31:47.113Z",
    slug: "mykonos-reflection-elixir",
    name: "Mykonos Reflection Elixir Extrait de Parfum",
    modalName: "Mykonos Reflection Elixir Extrait",
    shortName: "Reflection Elixir",
    category: "Niche",
    image: "/products/mykonos-reflection-elixir.png",
    sizes: {"5ml":8,"10ml":14,"20ml":27},
    badge: "FRESH DROP",
    rating: 8.5,
    ratingLabel: "PlayNice Pick",
    season: "all",
    moods: ["clean","summer","signature"],
    recommendations: ["khadlaj-island-dreams","essential-parfums-nice-bergamote","french-avenue-pinnace-oryn"],
    inspiredBy: {
      name: "Louis Vuitton Symphony",
      short: "Symphony DNA"},
    noteMap: {
      top: ["grapefruit","bergamot","ginger","rhubarb"],
      heart: ["ylang-ylang","peach","magnolia"],
      base: ["ambroxan","musk"]
    }
  },
  {
    id: 123,
    addedAt: "2026-11-23T22:51:49.027Z",
    slug: "mykonos-conquer",
    name: "Mykonos Conquer Extrait de Parfum",
    modalName: "Mykonos Conquer Extrait",
    shortName: "Conquer",
    category: "Niche",
    image: "/products/mykonos-conquer.png",
    sizes: {"5ml":8,"10ml":14,"20ml":27},
    badge: "SIGNATURE",
    rating: 8.5,
    ratingLabel: "PlayNice Pick",
    season: "all",
    moods: ["clean","signature","date"],
    recommendations: ["ysl-myslf-edp","prada-paradigme-edp","rayhaan-vantage"],
    inspiredBy: {
      name: "Yves Saint Laurent MYSLF L'Absolu",
      short: "MYSLF L'Absolu DNA"
    },
    noteMap: {
      top: ["bergamot","ginger","cardamom"],
      heart: ["iris","orange-blossom"],
      base: ["patchouli","musk","amber","vanilla"]
    }
  },
  {
    id: 124,
    addedAt: "2026-11-23T23:10:36.562Z",
    slug: "mykonos-dark-secret",
    name: "Mykonos Dark Secret Extrait de Parfum",
    modalName: "Mykonos Dark Secret Extrait",
    shortName: "Dark Secret",
    category: "Niche",
    image: "/products/mykonos-dark-secret.png",
    sizes: {"5ml":5,"10ml":9,"20ml":17},
    badge: "DATE NIGHT",
    rating: 8.4,
    ratingLabel: "PlayNice Pick",
    season: "winter",
    moods: ["rich","date","signature"],
    recommendations: ["lattafa-khamrah-qahwa","lattafa-khamrah-waha-edp","tom-ford-noir-extreme"],
    inspiredBy: {
      name: "Kilian Angels' Share",
      short: "Angels' Share DNA"
    },
    noteMap: {
      top: ["black-cherry","saffron","bergamot"],
      heart: ["cinnamon","nutmeg","marigold","jasmine","praline"],
      base: ["amber","musk","tonka-bean","sandalwood"]
    }
  },
  {
    id: 125,
    addedAt: "2026-11-26T23:36:46.996Z",
    slug: "nishane-ani-x",
    name: "Nishane Ani X Extrait de Parfum",
    modalName: "Nishane Ani X Extrait",
    shortName: "Ani X",
    category: "Niche",
    image: "/products/nishane-ani-x.png",
    sizes: {"2ml":9,"5ml":21,"10ml":39},
    badge: "LUXURY PICK",
    rating: 9,
    ratingLabel: "PlayNice Pick",
    season: "all",
    moods: ["signature","rich","date"],
    recommendations: ["nishane-hundred-silent-ways-x","xerjoff-naxos","goldfield-banks-ingenious-ginger"],
    inspiredBy: {
      name: "Original Nishane creation — Ani reinterpretation",
      short: "Ani X Vanilla Amber DNA"
    },
    noteMap: {
      top: ["bergamot","lemon","aqua-accord","honeydew-melon","cardamom","ginger","pink-pepper"],
      heart: ["lavender","sage","green-apple","black-currant","rose","patchouli"],
      base: ["cedarwood","cashmere","vanilla","ambergris","white-musk","sandalwood"]
    }
  },
  {
    id: 126,
    addedAt: "2026-12-01T22:54:09.028Z",
    slug: "parfums-de-marly-castley",
    name: "Parfums de Marly Castley Eau de Parfum",
    modalName: "Parfums de Marly Castley EDP",
    shortName: "Castley",
    category: "Niche",
    image: "/products/parfums-de-marly-castley.png",
    sizes: {"2ml":8,"5ml":18,"10ml":32},
    badge: "LUXURY PICK",
    rating: 9,
    ratingLabel: "PlayNice Pick",
    season: "all",
    moods: ["clean","signature","rich"],
    recommendations: ["goldfield-banks-ingenious-ginger","mancera-cosmic-pepper","nishane-hacivat-x"],
    inspiredBy: {
      name: "Original Parfums de Marly creation",
      short: "Citrus Spicy Woody Amber DNA"
    },
    noteMap: {
      top: ["bergamot","ginger","black-pepper"],
      heart: ["petitgrain","timut-pepper","neroli"],
      base: ["akigalawood","labdanum","benzoin"]
    }
  },
  {
    id: 127,
    addedAt: "2026-12-01T23:40:52.930Z",
    slug: "nishane-wulong-cha",
    name: "Nishane Wūlóng Chá Extrait de Parfum",
    modalName: "Nishane Wūlóng Chá Extrait",
    shortName: "Wūlóng Chá",
    category: "Niche",
    image: "/products/nishane-wulong-cha.png",
    sizes: {"2ml":7,"5ml":16,"10ml":29},
    badge: "LUXURY PICK",
    rating: 8.9,
    ratingLabel: "PlayNice Pick",
    season: "summer",
    moods: ["clean","summer","signature"],
    recommendations: ["essential-parfums-nice-bergamote","acqua-di-parma-fico-di-amalfi","arabiyat-prestige-marwa"],
    inspiredBy: {
      name: "Original Nishane creation",
      short: "Citrus Oolong Tea DNA"
    },
    noteMap: {
      top: ["bergamot","litsea-cubeba","mandarin","orange"],
      heart: ["oolong-tea","nutmeg"],
      base: ["fig","white-musk"]
    }
  },
  {
    id: 128,
    addedAt: "2026-12-04T22:11:50.020Z",
    slug: "byredo-gypsy-water",
    name: "Byredo Gypsy Water Eau de Parfum",
    modalName: "Byredo Gypsy Water EDP",
    shortName: "Gypsy Water",
    category: "Niche",
    image: "/products/byredo-gypsy-water.png",
    sizes: {"2ml":8,"5ml":19,"10ml":34},
    badge: "TOP RATED",
    rating: 8.7,
    ratingLabel: "PlayNice Pick",
    season: "all",
    moods: ["clean","casual","signature"],
    recommendations: ["nishane-wulong-cha","essential-parfums-orange-x-santal","essential-parfums-nice-bergamote"],
    inspiredBy: {
      name: "Original Byredo creation",
      short: "Woody Aromatic Vanilla DNA"
    },
    noteMap: {
      top: ["bergamot","juniper-berries","lemon","black-pepper"],
      heart: ["incense","orris","pine-needles"],
      base: ["amber","sandalwood","vanilla"]
    }
  },
  {
    id: 129,
    addedAt: "2026-12-04T22:55:04.437Z",
    slug: "matiere-premiere-cologne-cedrat",
    name: "Matiere Premiere Cologne Cédrat Eau de Parfum",
    modalName: "Matiere Premiere Cologne Cédrat EDP",
    shortName: "Cologne Cédrat",
    category: "Niche",
    image: "/products/matiere-premiere-cologne-cedrat.png",
    sizes: {"2ml":9,"5ml":21,"10ml":39},
    badge: "LUXURY PICK",
    rating: 8.7,
    ratingLabel: "PlayNice Pick",
    season: "summer",
    moods: ["clean","summer","signature"],
    recommendations: ["nishane-wulong-cha","essential-parfums-nice-bergamote","mancera-cedrat-boise"],
    inspiredBy: {
      name: "Original Matiere Premiere creation",
      short: "Italian Citron Spicy Tea DNA"
    },
    noteMap: {
      top: ["italian-citron","italian-bergamot"],
      heart: ["black-pepper","pink-pepper"],
      base: ["mate-absolute"]
    }
  },
  {
    id: 130,
    addedAt: "2026-12-11T13:46:48.688Z",
    slug: "mykonos-dreamscape",
    name: "Mykonos Dreamscape Extrait de Parfum",
    modalName: "Mykonos Dreamscape Extrait",
    shortName: "Dreamscape",
    category: "Niche",
    image: "/products/mykonos-dreamscape.png",
    sizes: {"5ml":5.5,"10ml":10,"20ml":19},
    badge: "CROWD FAVORITE",
    rating: 8.7,
    ratingLabel: "PlayNice Pick",
    season: "winter",
    moods: ["rich","date","signature"],
    recommendations: ["khadlaj-island-sun","nishane-ani-x","french-avenue-vulcan-sable"],
    inspiredBy: {
      name: "Stéphane Humbert Lucas 777 God of Fire",
      short: "God of Fire DNA"
    },
    noteMap: {
      top: ["mango","italian-lemon","rhubarb"],
      heart: ["ginger","jasmine","violet","praline","pink-pepper"],
      base: ["cedarwood","ambergris","tonka-bean","moss"]
    }
  },
  {
    id: 131,
    addedAt: "2026-12-11T14:32:20.904Z",
    slug: "mykonos-slow-living",
    name: "Mykonos Slow Living Eau de Parfum",
    modalName: "Mykonos Slow Living EDP",
    shortName: "Slow Living",
    category: "Niche",
    image: "/products/mykonos-slow-living.png",
    sizes: {"5ml":8,"10ml":14,"20ml":27},
    badge: "SUMMER HIT",
    rating: 8.5,
    ratingLabel: "PlayNice Pick",
    season: "all",
    moods: ["clean","summer","signature"],
    recommendations: ["essential-parfums-nice-bergamote","nishane-wulong-cha","acqua-di-parma-colonia-pura"],
    inspiredBy: {
      name: "Maison Francis Kurkdjian Petit Matin",
      short: "Petit Matin DNA"
    },
    noteMap: {
      top: ["lemon","lemon-blossom"],
      heart: ["neroli","lavender"],
      base: ["orcanox","musk","cedarwood"]
    }
  },
  {
    id: 132,
    addedAt: "2026-12-11T15:55:23.891Z",
    slug: "french-avenue-pierce",
    name: "French Avenue An Equestrian Series Pierce Eau de Parfum",
    modalName: "French Avenue An Equestrian Series Pierce EDP",
    shortName: "Pierce",
    category: "Arabian",
    image: "/products/french-avenue-pierce.png",
    sizes: {"5ml":5,"10ml":9,"20ml":17},
    badge: "FRESH DROP",
    rating: 8.6,
    ratingLabel: "PlayNice Pick",
    season: "summer",
    moods: ["fresh","clean","signature"],
    recommendations: ["afnan-turathi-blue","acqua-di-parma-colonia-essenza","matiere-premiere-cologne-cedrat"],
    inspiredBy: {
      name: "Parfums de Marly Perseus",
      short: "Perseus DNA"
    },
    noteMap: {
      top: ["neroli","bergamot","grapefruit"],
      heart: ["geranium","clary-sage","elemi"],
      base: ["cashmere-wood","ambergris","vetiver"]
    }
  },
  {
    id: 133,
    addedAt: "2026-12-22T21:14:52.553Z",
    slug: "etat-libre-dorange-you-or-someone-like-you",
    name: "Etat Libre d'Orange You or Someone Like You Eau de Parfum",
    modalName: "Etat Libre d'Orange You or Someone Like You EDP",
    shortName: "You or Someone Like You",
    category: "Niche",
    image: "/products/etat-libre-dorange-you-or-someone-like-you.png",
    sizes: {"2ml":5,"5ml":12,"10ml":21},
    badge: "EDITOR'S CHOICE",
    rating: 8.8,
    ratingLabel: "PlayNice Pick",
    season: "summer",
    moods: ["clean","summer","signature"],
    recommendations: ["nishane-wulong-cha","essential-parfums-nice-bergamote","mykonos-slow-living"],
    inspiredBy: {
      name: "Original Etat Libre d'Orange creation",
      short: "Mint Green Floral DNA"
    },
    noteMap: {
      top: ["mint","grapefruit","bergamot","anise"],
      heart: ["green-notes","cassis","rose","hedione","cut-grass"],
      base: ["white-musk"]
    }
  },
  {
    id: 134,
    addedAt: "2026-12-22T22:33:40.981Z",
    slug: "sospiro-vibrato",
    name: "Sospiro Vibrato Eau de Parfum",
    modalName: "Sospiro Vibrato EDP",
    shortName: "Vibrato",
    category: "Niche",
    image: "/products/sospiro-vibrato.png",
    sizes: {"2ml":9,"5ml":20,"10ml":36},
    badge: "LUXURY PICK",
    rating: 9.1,
    ratingLabel: "PlayNice Pick",
    season: "summer",
    moods: ["fresh","elegant","signature"],
    recommendations: ["goldfield-banks-ingenious-ginger","parfums-de-marly-castley","matiere-premiere-cologne-cedrat"],
    inspiredBy: {
      name: "Original Sospiro creation",
      short: "Citrus Spicy Woody DNA"
    },
    noteMap: {
      top: ["grapefruit","bergamot","mandarin","ginger","rosemary"],
      heart: ["magnolia","damask-rose","blond-wood"],
      base: ["vetiver","patchouli","indian-sandalwood","musk","crystal-amber","tonka-bean"]
    }
  },
  {
    id: 135,
    addedAt: "2026-12-22T23:45:58.245Z",
    slug: "sospiro-il-padrino",
    name: "Sospiro Il Padrino Eau de Parfum",
    modalName: "Sospiro Il Padrino EDP",
    shortName: "Il Padrino",
    category: "Niche",
    image: "/products/sospiro-il-padrino.png",
    sizes: {"2ml":9,"5ml":20,"10ml":36},
    badge: "LUXURY PICK",
    rating: 9.1,
    ratingLabel: "PlayNice Pick",
    season: "winter",
    moods: ["rich","evening","signature"],
    recommendations: ["xerjoff-naxos","nishane-ani-x","nishane-hundred-silent-ways-x"],
    inspiredBy: {
      name: "Original Sospiro creation",
      short: "Boozy Woody Amber DNA"
    },
    noteMap: {
      top: ["dark-rum","amaretto","cassis","bergamot"],
      heart: ["patchouli-blossoms","dry-amber","sandalwood"],
      base: ["labdanum","vanilla-wood","siam-benzoin"]
    }
  }

];