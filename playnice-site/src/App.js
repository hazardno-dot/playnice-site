import { productDisplayImage, fallbackProductImage, productCardImageSources, fallbackProductCardImage } from "./features/product-media/signatureMedia";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback } from "react";
import "./App.css";
import SeasonalGreeting from "./features/seasonal-greeting/SeasonalGreeting";
import { SEASONAL_GREETING } from "./features/seasonal-greeting/seasonalGreetingConfig";
import { isValidCheckoutEmail } from "./lib/checkoutEmailValidation";
import HeaderNext, { CartIcon } from "./features/header/HeaderNext";
import FragranceVoiceDictation from "./features/discovery/FragranceVoiceDictation";
import { trackPageView, trackEvent, trackMeta } from "./lib/ga";
import { buildMetaCatalogParams } from "./lib/metaCatalogParams";
import {
  buildEcommerceItem,
  buildEcommerceItems,
  getEcommerceValue,
  buildProductListEvent,
  buildProductSelectionEvent,
} from "./features/analytics/analyticsDerivations";
import { journalArticles } from "./data/journal";
import { categoryLabels, products } from "./data/products";
import {
  productCopyBySlug,
  productWearContextBySlug,
} from "./data/products/productContentBySlug";
import { translations } from "./data/translations";
import { BASE_HERO_SLIDES } from "./data/heroSlides.generated";
import { ANNOUNCEMENT_ITEMS } from "./data/announcementConfig.generated";
import TheNoteMap from "./features/note-map/TheNoteMap";
import MobileShopV2 from "./mobile-v2/shop/MobileShopV2";
import MobilePartnerSpotlight from "./mobile-v2/content/MobilePartnerSpotlight";
import MobileProductPage from "./mobile-v2/product-page/MobileProductPage";
import { getJournalArticleSlug } from "./lib/journalSlug";
import { registerProductActions } from "./lib/productActionsGateway";
import { observeInventoryCartIntent } from "./features/cart/inventoryShadowObserver";
import { assessCartQuantityCap, previewCapForProduct, warmPurchaseCapPolicy } from "./features/cart/cartQuantityCap";
import { isStockDecisionBlocked, isStockDecisionPending, noteInventoryCartClick, warmStockDecision } from "./features/cart/shopInventoryDecision";
import {
  SITE_BASE_URL,
  getProductSlug,
  getProductUrl,
  getSeoProductUrl,
  getSeoProductImage,
  getProductFromCurrentUrl,
  getProductSeoTitle,
  getProductMetaDescription,
  getProductStructuredData,
} from "./app/seo/productSeo";
import {
  getJournalSeoUrl,
  getJournalSeoImage,
  getJournalSeoTitle,
  getJournalSeoDescription,
  getJournalStructuredData,
} from "./app/seo/journalSeo";
import { useGlobalVoicesNavigation } from "./features/global-voices/useGlobalVoicesNavigation";
import { useGlobalVoicesProfiles } from "./features/global-voices/useGlobalVoicesProfiles";
import { getAppSeoMetadata } from "./app/seo/appSeo";
import {readArtRoute} from "./features/global-voices/artRoutes";
import {
  getScentRequestMatchResult as matchScentRequest,
  normalizeScentName,
} from "./features/scent-request/scentRequestMatching";
import {
  getVisibleCommunityRequests as getVisibleCommunityRequestsPure,
  mergeExistingCollectionRequests as mergeExistingCollectionRequestsPure,
  sortExistingCollectionRequests,
  getOptimisticCommunityVoteState,
  rollbackCommunityVote,
  upsertCommunityRequestVote,
} from "./features/scent-request/communityRequestHelpers";
import { buildAnnouncementItems } from "./features/announcement/announcementItems";
import { useAnnouncementTiming } from "./features/announcement/useAnnouncementTiming";
import {
  SMART_CTA_INITIAL_STATS,
  resolveSmartCtaVibe,
  incrementSmartCtaStats,
  buildStickyCtaData,
} from "./features/sticky-cta/stickyCtaDerivations";
import {
  getDiscoveryProducts,
  calculateDiscoverySetTotals,
  toggleDiscoverySelection,
  buildDiscoveryBundleItem,
  addOrIncrementCartItem,
  rehydrateCart,
  updateCartItemQuantity,
  removeCartItem,
  getDirectPurchaseProduct as getDirectPurchaseProductPure,
  getProductPurchaseSelection,
  buildCheckoutEmailRecommendations,
} from "./features/commerce/commerceDerivations";
import {
  acquireSubmissionLock,
  isConfirmedOrderResult,
  readStoredArray,
  releaseSubmissionLock,
} from "./features/commerce/criticalPathGuards";
import { getCommerceOverlayTransition } from "./features/commerce/commerceOverlayState";
import {
  DISCOVERY_PROMPTS,
  getDiscoveryAnalyticsParams as getDiscoveryAnalyticsParamsPure,
  getDiscoveryReferenceQuery,
  getDiscoveryResultPresentation,
  orderDiscoveryResultsForPresentation,
  buildDiscoveryResultClickParams,
  buildDiscoveryAttribution,
} from "./features/discovery/discoveryDerivations";
import {
  getMinPrice as getMinPricePure,
  getProductCopy as getProductCopyPure,
  getInitialViewFromLocation,
  getJustInProducts,
  getNewProductsSignature,
  createJustInProductIdSet,
  isProductInIdSet,
  getInitialShopStateFromSearch,
} from "./features/shop/shopBootstrapHelpers";
import {
  filterAndSortProducts,
  getCategoryOptions,
  getScentMoodOptions,
  getSeasonOptions,
  getSortOptions,
  getSelectedOption,
  getPaginationData,
  getProductThumbnail as getProductThumbnailPure,
} from "./features/shop/shopDerivations";
import {
  getJournalText as getJournalTextPure,
  getJournalAvatarLetter as getJournalAvatarLetterPure,
  getJournalArticleKey as getJournalArticleKeyPure,
  getRelatedJournalProducts as getRelatedJournalProductsPure,
  sortJournalArticles,
  getJournalNavigation,
  getLatestJournalState,
  findJournalArticleBySlug,
} from "./features/journal/journalDerivations";
import {
  getJournalSavedFeedback as getJournalSavedFeedbackPure,
  updateJournalFeedbackVote,
  updateJournalFeedbackNote,
  clearSubmittedJournalNote,
  getJournalFeedbackSubmission,
  buildJournalFeedbackPayload,
} from "./features/journal/journalFeedbackHelpers";
import {
  loadScentRequestTotals,
  submitCanonicalJournalFeedback,
  submitCanonicalScentRequest,
} from "./features/community/communityIntakeClient";
import {
  getCartSummary,
  getOverlayVisibility,
  buildManagedShopUrl,
  getProductOriginView,
} from "./features/app/appStateDerivations";
import {
  HERO_VIDEOS,
  FOREVER_ALOE_URL,
  getImpactProducts,
  buildSideRailAds,
  getSideRailVisibility,
  shouldShowBackToTopButton,
  getHeroManifestos,
} from "./features/home/homeContentDerivations";

const loadGlobalVoices = () => import("./features/global-voices/GlobalVoices");
const GlobalVoices = React.lazy(loadGlobalVoices);
const Exhibition = React.lazy(() => import("./features/exhibition/Exhibition"));
const JournalArticlePage = React.lazy(() => import("./features/journal/JournalArticlePage"));
const JournalPage = React.lazy(() => import("./features/journal/JournalPage"));

const JOURNAL_SEEN_KEY = "playnice_latest_journal_seen_v1";

/* =========================================
   GLOBAL CONSTANTS & HELPERS
========================================= */
const PRODUCT_PAGE_SIZE_OPTIONS = [12, 24, 48, 96];
const DISCOVERY_RESULTS_PER_PAGE = 5;
const SHIPPING_COST = 4.0;
const FREE_SHIPPING_THRESHOLD = 49;

function formatPrice(value) {
  return `€${Number(value).toFixed(2)}`;
}

const isValidEmail = isValidCheckoutEmail;

const getMinPrice = (product) =>
  getMinPricePure(product);

const CART_STORAGE_KEY = "playnice_cart";
const CART_OPEN_SESSION_KEY = "playnice_cart_open_v1";

function safeReadLocalStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function smoothScrollToTop() {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: reduceMotion ? "auto" : "smooth"
  });
}

function getDefaultLanguage() {
  if (typeof window === "undefined") return "sr";

  let savedLang = null;

  try {
    savedLang = window.localStorage.getItem("playnice_lang");
  } catch {}

  if (savedLang === "sr" || savedLang === "en") return savedLang;

  const browserLang = (window.navigator.language || "").toLowerCase();
  if (
    browserLang.startsWith("sr") ||
    browserLang.startsWith("hr") ||
    browserLang.startsWith("bs") ||
    browserLang.startsWith("me")
  ) {
    return "sr";
  }

  return "en";
}

function getProductCopy(product, lang) {
  return getProductCopyPure(
    product,
    lang,
    productCopyBySlug
  );
}

const getJournalText = (field, lang) =>
  getJournalTextPure(field, lang);

const getJournalAvatarLetter = (lang) =>
  getJournalAvatarLetterPure(lang);

const getRelatedJournalProducts = (article) =>
  getRelatedJournalProductsPure({
    article,
    products,
    getProductSlug,
  });

const getJournalArticleKey = (article) =>
  getJournalArticleKeyPure(article);

const getJournalArticleFromCurrentUrl = () => {
  if (typeof window === "undefined") return null;

  const match = window.location.pathname.match(
    /^\/journal\/([^/]+)$/
  );

  if (!match?.[1]) return null;

  return findJournalArticleBySlug({
    articles: journalArticles,
    slug: decodeURIComponent(match[1]),
    getArticleSlug: getJournalArticleSlug,
  });
};

const getInitialView = () => {
  if (typeof window === "undefined") return "home";

  return getInitialViewFromLocation({
    pathname: window.location.pathname,
    search: window.location.search,
  });
};

const shuffleHeroSlides = (slides) => {
  const shuffled = [...slides];

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
  }

  return shuffled;
};

/* =========================================
   SHOP_NEW_PRODUCTS_SEEN_KEY
========================================= */
const SHOP_NEW_PRODUCTS_SEEN_KEY = "playnice_seen_new_products_signature";

const JUST_IN_PRODUCT_IDS =
  createJustInProductIdSet(products);

const isJustInProduct = (product) =>
  isProductInIdSet(
    product,
    JUST_IN_PRODUCT_IDS
  );

/* =========================================
   getInitialShopState
========================================= */

const getInitialShopState = () => {
  if (typeof window === "undefined") {
    return getInitialShopStateFromSearch("");
  }

  return getInitialShopStateFromSearch(
    window.location.search
  );
};

/* =========================================
   APP
========================================= */
  function App() {

  const headerVariant = useMemo(() => {
    if (typeof window === "undefined") return "next";

    return new URLSearchParams(window.location.search).get("header") === "classic"
      ? "classic"
      : "next";
  }, []);

    const initialShopStateRef = useRef(null);

  if (initialShopStateRef.current === null) {
    initialShopStateRef.current = getInitialShopState();
  }

  const initialShopState = initialShopStateRef.current;

  /* =========================================
     APP STATE
  ========================================= */
  const [lang, setLang] = useState(() => getDefaultLanguage());
  const [view, setView] = useState(() => getInitialView());
  const gvNavigationEnabled = useGlobalVoicesNavigation();
  useEffect(() => { if (gvNavigationEnabled) loadGlobalVoices().catch(() => {}); }, [gvNavigationEnabled]);
  const gvReturnScrollRef = useRef(null);
  const gvPendingScrollRef = useRef(null);
  const [creatorSlug, setCreatorSlug] = useState(() => typeof window === "undefined" ? "" : (window.location.pathname.match(/^\/global-voices\/([^/]+)\/?$/)?.[1] || ""));
  const { profiles: gvProfiles, loadState: gvLoadState, portraitsEnabled: gvPortraitsEnabled, indexingEnabled: gvIndexingEnabled, retry: gvRetry } = useGlobalVoicesProfiles(view === "global-voices" && !readArtRoute(), creatorSlug, gvNavigationEnabled && view !== "global-voices");
  useLayoutEffect(() => {
    if (view !== "global-voices" || gvPendingScrollRef.current === null || (gvLoadState !== "ready" && gvPendingScrollRef.current !== 0)) return;
    const target = gvPendingScrollRef.current;
    gvPendingScrollRef.current = null;
    window.scrollTo({top:target,left:0,behavior:"instant"});
  }, [view, creatorSlug, gvLoadState, gvProfiles]);
  const [category, setCategory] = useState(initialShopState.category);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [seasonMenuOpen, setSeasonMenuOpen] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(initialShopState.searchTerm);
  const [cartOpen, setCartOpen] = useState(() => {
    if (typeof window === "undefined") return false;

    try {
      const storedCart =
        readStoredArray(
          window.localStorage,
          CART_STORAGE_KEY
        );

      return (
        storedCart.length > 0 &&
        window.sessionStorage.getItem(
          CART_OPEN_SESSION_KEY
        ) === "1"
      );
    } catch {
      return false;
    }
  });
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState("");
  const [currentPage, setCurrentPage] = useState(
    initialShopState.currentPage
  );
  const [productsPerPage, setProductsPerPage] = useState(24);
  const [cart, setCart] = useState(() =>
    rehydrateCart(
      readStoredArray(
        typeof window === "undefined"
          ? null
          : window.localStorage,
        CART_STORAGE_KEY
      ),
      products
    )
  );
  const [selectedSize, setSelectedSize] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [existingCollectionRequests, setExistingCollectionRequests] = useState(() => {
    const fallback = [
      { name: "Yves Saint Laurent Y Iced Cologne", votes: 27, lockedVotes: 27 },
      { name: "Prada Paradigme Eau de Parfum", votes: 25, lockedVotes: 25 },
      { name: "Valentino Uomo Born In Roma Coral Fantasy", votes: 16, lockedVotes: 16 },
      { name: "Lattafa Khamrah Waha Eau de Parfum", votes: 13, lockedVotes: 13 },
      { name: "Club De Nuit Intense Overdose", votes: 12, lockedVotes: 12 },
      { name: "Carolina Herrera Bad Boy Cobalt Eau de Parfum", votes: 5, lockedVotes: 5 },
      { name: "Rayhaan Azul Eau de Parfum", votes: 3, lockedVotes: 3 },
    ];

    if (typeof window === "undefined") return fallback;

    try {
      const cached = JSON.parse(
        localStorage.getItem("playnice_existing_collection_requests_v1") || "[]"
      );

      return Array.isArray(cached) && cached.length > 0 ? cached : fallback;
    } catch {
      return fallback;
    }
  });
  const [orderSuccessMessage, setOrderSuccessMessage] = useState("");
  const [storyOpen, setStoryOpen] = useState(false);
  const [inlineAddedKey, setInlineAddedKey] = useState(null);
  const [catalogPreview, setCatalogPreview] = useState(null);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [sortBy, setSortBy] = useState(initialShopState.sortBy);
  const [season, setSeason] = useState(initialShopState.season);
  const [scentMood, setScentMood] = useState(initialShopState.scentMood);
  const [privateSelectionOpen, setPrivateSelectionOpen] = useState(false);
  const [closingVisible, setClosingVisible] = useState(false);
  const [currentHero, setCurrentHero] = useState(0);
  const heroNavigationRequestRef = useRef(0);
  const heroHoveredRef = useRef(false);
  const heroAutoplayResumeTimeoutRef = useRef(null);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroCollectionFilter, setHeroCollectionFilter] = useState(null);
  const [heroCollectionTitle, setHeroCollectionTitle] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(0);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isVideoInView, setIsVideoInView] = useState(false);
  const productRequestOpenTimeoutRef = useRef(null);
  const [noteMapOpen, setNoteMapOpen] = useState(false);
  const [manifestoOpen, setManifestoOpen] = useState(false);
  const [activeManifesto, setActiveManifesto] = useState(null);

  /* DISCOVERY SET */

  const [discoveryBuilderOpen, setDiscoveryBuilderOpen] = useState(false);
  const [discoveryType, setDiscoveryType] = useState("designerNiche");
  const [discoverySelected, setDiscoverySelected] = useState([]);

  const DISCOVERY_REQUIRED_COUNT = 5;
  const DISCOVERY_DISCOUNT = 0.10;

  const DISCOVERY_CONFIGS = {
    designerNiche: {
      key: "designer-niche",
      size: "2ml",
      categories: ["Designer", "Niche"],
      cartName: "PlayNice Designer & Niche Discovery Set"
    },

    arabian: {
      key: "arabian",
      size: "5ml",
      categories: ["Arabian"],
      cartName: "PlayNice Arabian Discovery Set"
    }
  };

  const activeDiscoveryConfig = DISCOVERY_CONFIGS[discoveryType];

  /* DISCOVERY SET END */

  const [miniCartPreview, setMiniCartPreview] = useState(null);
  const miniCartTimerRef = useRef(null);

  const [miniCartPreviewId, setMiniCartPreviewId] = useState(0);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isMobileProductModalViewport, setIsMobileProductModalViewport] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 640px)").matches
  );

  const [discoveryQuery, setDiscoveryQuery] = useState("");
  const [discoveryResults, setDiscoveryResults] = useState([]);
  const [discoveryFeedback, setDiscoveryFeedback] = useState("");
  const [discoveryPage, setDiscoveryPage] = useState(1);
  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const discoveryAttributionRef = useRef(null);
  const productAttributionRef = useRef(null);
  const discoverySearchContextRef = useRef(null);
  const discoveryConversationRef = useRef(null);
  const discoveryOriginSurfaceRef = useRef("home");
  const productOriginSurfaceRef = useRef("");
  const discoveryQueryRef = useRef(discoveryQuery);
  const discoverySearchHandlerRef = useRef(null);

  discoveryQueryRef.current = discoveryQuery;

  const clearDiscoveryHistoryMarker = useCallback(() => {
    if (
      window.history.state?.playniceDiscoveryOpen !== true &&
      !window.history.state?.playniceDiscoveryQuery
    ) {
      return;
    }

    const nextState = { ...(window.history.state || {}) };
    delete nextState.playniceDiscoveryOpen;
    delete nextState.playniceDiscoveryQuery;

    window.history.replaceState(
      nextState,
      "",
      window.location.pathname + window.location.search
    );
  }, []);

  const resetDiscoverySession = useCallback(() => {
    setDiscoveryQuery("");
    setDiscoveryResults([]);
    setDiscoveryFeedback("");
    setDiscoveryPage(1);
    discoveryAttributionRef.current = null;
    discoverySearchContextRef.current = null;
    discoveryConversationRef.current = null;
  }, []);

  const closeDiscovery = useCallback(() => {
    clearDiscoveryHistoryMarker();
    setDiscoveryOpen(false);
    resetDiscoverySession();
  }, [clearDiscoveryHistoryMarker, resetDiscoverySession]);

  const orderedDiscoveryResults = useMemo(
    () =>
      orderDiscoveryResultsForPresentation(
        discoveryResults
      ),
    [discoveryResults]
  );

  const discoveryTotalPages = Math.max(
    1,
    Math.ceil(
      orderedDiscoveryResults.length /
        DISCOVERY_RESULTS_PER_PAGE
    )
  );

  const discoveryPageStart =
    (discoveryPage - 1) *
    DISCOVERY_RESULTS_PER_PAGE;

  const visibleDiscoveryResults =
    orderedDiscoveryResults.slice(
      discoveryPageStart,
      discoveryPageStart +
        DISCOVERY_RESULTS_PER_PAGE
    );

  const newProductsSignature = useMemo(() => {
    return getNewProductsSignature(products);
  }, []);

  const [hasNewShopProducts, setHasNewShopProducts] = useState(() => {
    if (typeof window === "undefined") return false;

    const currentSignature = getNewProductsSignature(products);

    if (!currentSignature) return false;

    try {
      return (
        localStorage.getItem(SHOP_NEW_PRODUCTS_SEEN_KEY) !== currentSignature
      );
    } catch {
      return false;
    }
  });

  const [wishlist, setWishlist] = useState(() =>
    safeReadLocalStorage("playnice_wishlist", [])
  );
  const [sprayingWishlistId, setSprayingWishlistId] = useState(null);

  const [checkoutEmailTouched, setCheckoutEmailTouched] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    country: "ME",
    otherCountry: "",
    city: "",
    address: "",
    note: ""
  });

const checkoutCountryOptions = [
  { value: "ME", sr: "Crna Gora", en: "Montenegro" },
  { value: "RS", sr: "Srbija", en: "Serbia" },
  { value: "BA", sr: "Bosna i Hercegovina", en: "Bosnia and Herzegovina" },
  { value: "HR", sr: "Hrvatska", en: "Croatia" },
  { value: "SI", sr: "Slovenija", en: "Slovenia" },
  { value: "MK", sr: "Severna Makedonija", en: "North Macedonia" },
  { value: "AL", sr: "Albanija", en: "Albania" },
  { value: "OTHER", sr: "Druga zemlja", en: "Other country" }
];

const selectedCheckoutCountry =
  checkoutCountryOptions.find((country) => country.value === checkoutForm.country) ||
  checkoutCountryOptions[0];

const selectedCheckoutCountryLabel =
  lang === "sr" ? selectedCheckoutCountry.sr : selectedCheckoutCountry.en;

const isMontenegroOrder = checkoutForm.country === "ME";
const isInternationalEnquiry = checkoutForm.country && checkoutForm.country !== "ME";

  const [hasUserPickedSize, setHasUserPickedSize] = useState(false);

  const [journalPageArticle, setJournalPageArticle] = useState(
    () => getJournalArticleFromCurrentUrl()
  );

  const [seenLatestJournalKey, setSeenLatestJournalKey] = useState(() => {
  if (typeof window === "undefined") return "";

  try {
    return localStorage.getItem(JOURNAL_SEEN_KEY) || "";
  } catch {
    return "";
  }
});

  const [journalFeedback, setJournalFeedback] = useState({});
  const [journalVoteSuccess, setJournalVoteSuccess] = useState("");
  const [journalFeedbackSuccess, setJournalFeedbackSuccess] = useState(false);

  const [scentRequestValue, setScentRequestValue] = useState("");
  const [scentRequestStatus, setScentRequestStatus] = useState("");
  const [scentRequestSubmitting, setScentRequestSubmitting] = useState(false);

  const [communityRequests, setCommunityRequests] = useState(() => {
  const defaultRequests = [
    { name: "LV Imagination", votes: 21 },
    { name: "Xerjoff Naxos", votes: 14 },
    { name: "Gentle Fluidity Silver", votes: 12 },
    { name: "Side Effect", votes: 9 }
  ];

  if (typeof window === "undefined") return defaultRequests;

  try {
    const saved = localStorage.getItem("playnice_scent_requests");

    if (!saved) return defaultRequests;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return defaultRequests;

    return parsed;
  } catch {
    return defaultRequests;
  }
});

const [communityRequestTrends, setCommunityRequestTrends] = useState({});
const [communityTopThreeEntries, setCommunityTopThreeEntries] = useState({});

const isNewRequest = (request) => {
  if (request.votes > 1) return false;

  if (!request.firstSeen) return false;

  const ageInDays =
    (Date.now() - new Date(request.firstSeen).getTime()) /
    (1000 * 60 * 60 * 24);

  return ageInDays <= 7;
};

  /* =========================================
     APP REFS
  ========================================= */
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const checkoutAutoCloseTimeoutRef = useRef(null);
  const checkoutSubmissionInFlightRef = useRef(false);
  const fallbackDeviceIdRef = useRef(null);
  const communityVoteInFlightRef = useRef(new Set());
  const productGridRef = useRef(null);
  const hasMountedShopFiltersRef = useRef(false);
  const isRestoringShopHistoryRef = useRef(false);
  const shopFilterStateRef = useRef({
    category,
    searchTerm,
    season,
    scentMood,
    sortBy
  });
  const [shouldScrollToGrid, setShouldScrollToGrid] = useState(false);
  const journalVoteSuccessTimeoutRef = useRef(null);
  const journalFeedbackSuccessTimeoutRef = useRef(null);

  useEffect(() => {
    shopFilterStateRef.current = {
      category,
      searchTerm,
      season,
      scentMood,
      sortBy
    };
  }, [category, searchTerm, season, scentMood, sortBy]);

  /* =========================================
     DERIVED TRANSLATIONS / STATIC ARRAYS
  ========================================= */
  const tr = translations[lang];

  const heroVideos = HERO_VIDEOS;

const videoFrameRef = useRef(null);
const videoRef = useRef(null);
const userPausedVideoRef = useRef(false);
const [isVideoPaused, setIsVideoPaused] = useState(false);

const goToNextVideo = () => {
  userPausedVideoRef.current = false;
  setIsVideoPaused(false);
  setShouldLoadVideo(true);
  setCurrentVideo((prev) => (prev + 1) % heroVideos.length);
};

const goToPrevVideo = () => {
  userPausedVideoRef.current = false;
  setIsVideoPaused(false);
  setShouldLoadVideo(true);

  setCurrentVideo((prev) =>
    prev === 0 ? heroVideos.length - 1 : prev - 1
  );
};

const selectVideo = (index) => {
  userPausedVideoRef.current = false;
  setIsVideoPaused(false);
  setShouldLoadVideo(true);
  setCurrentVideo(index);
};

const toggleVideoPlayback = () => {
  if (!shouldLoadVideo) {
    userPausedVideoRef.current = false;
    setShouldLoadVideo(true);
    setIsVideoPaused(false);
    return;
  }

  const video = videoRef.current;
  if (!video) return;

  if (video.paused) {
    userPausedVideoRef.current = false;

    const playPromise = video.play();

    if (playPromise?.catch) {
      playPromise.catch(() => setIsVideoPaused(true));
    }
  } else {
    userPausedVideoRef.current = true;
    video.pause();
  }
};

  const heroSlides = useMemo(() => {
  const [fixedFirstSlide, ...randomSlides] = BASE_HERO_SLIDES;

  return [fixedFirstSlide, ...shuffleHeroSlides(randomSlides)];
}, []);

const showHeroSlideWhenReady = useCallback(
  (index) => {
    if (index === currentHero) return;

    const slide = heroSlides[index];
    if (!slide) return;

    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    const imageSource = isMobile
      ? slide.mobileImage || slide.image
      : slide.desktopImage || slide.image;

    const requestId = ++heroNavigationRequestRef.current;
    const preloader = new Image();

    preloader.fetchPriority = "high";

    preloader.onload = async () => {
      try {
        await preloader.decode();
      } catch {
        // Slika je učitana; nastavljamo i ako decode nije podržan.
      }

      if (heroNavigationRequestRef.current !== requestId) return;

      setCurrentHero(index);
    };

    preloader.src = imageSource;
  },
  [currentHero, heroSlides]
);

  const impactProducts = useMemo(
    () => getImpactProducts(products),
    []
  );

 const filteredProducts = useMemo(
  () =>
    filterAndSortProducts({
      products,
      heroCollectionFilter,
      category,
      searchTerm,
      season,
      scentMood,
      sortBy,
    }),
  [
    category,
    searchTerm,
    season,
    scentMood,
    sortBy,
    heroCollectionFilter,
  ]
);

  const categoryOptions =
    getCategoryOptions(lang);

  const selectedCategory =
    getSelectedOption(
      categoryOptions,
      category
    );

  const scentMoodOptions =
    getScentMoodOptions(lang);

  const selectedScentMood =
    getSelectedOption(
      scentMoodOptions,
      scentMood
    );

/* =========================================
   newArrivalProducts
========================================= */

const newArrivalProducts = getJustInProducts(products);

const homeBestsellerProducts = [27, 30, 36, 47]
  .map((id) =>
    products.find(
      (product) => product.id === id
    )
  )
  .filter(Boolean);

const getProductThumbnail = (image = "") =>
  getProductThumbnailPure(image);

/* =========================================
   SIDE RAILS ADS
========================================= */
const foreverAloeUrl =
  FOREVER_ALOE_URL;

const sideRailAds =
  buildSideRailAds(lang);

const {
  blocked: sideRailBlocked,
  shouldShowSideRails,
  mobileSponsoredAd,
  shouldShowMobileSponsoredAd,
} = getSideRailVisibility({
  view,
  cartOpen,
  checkoutOpen,
  storyOpen,
  howItWorksOpen,
  privateSelectionOpen,
  catalogPreview,
  isMobileProductPageActive:
    isMobileProductModalViewport &&
    Boolean(selectedProduct),
  sideRailAds,
});

const handleSideRailAction = (ad) => {
  if (ad.href) {
    return;
  }

  if (ad.action === "shop") {
    setView("shop");
    setCurrentPage(1);

    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 0);

    return;
  }

  if (ad.action === "privateSelection") {
    setPrivateSelectionOpen(true);
  }
};

const handleSponsoredAdClick = (ad, placement) => {
  if (typeof trackEvent !== "function") return;

  trackEvent("sponsored_ad_click", {
    partner: ad?.partner || "forever_living",
    sellerId: ad?.sellerId || "360000920762",
    campaign: ad?.campaign || "aloe_drinks",
    placement,
    lang,
    view,
  });
};

const handleProductsPerPageChange = (value) => {
  setProductsPerPage(Number(value));
  setCurrentPage(1);
};

/* =========================================
   seasonOptions
========================================= */
const seasonOptions =
  getSeasonOptions(tr);

const sortOptions =
  getSortOptions(tr);

const selectedSeasonOption =
  getSelectedOption(
    seasonOptions,
    season
  );

const selectedSortOption =
  getSelectedOption(
    sortOptions,
    sortBy
  );

/* =========================================
   TOTAL PAGES
========================================= */
  const {
    totalPages,
    paginatedProducts,
  } = useMemo(
    () =>
      getPaginationData({
        filteredProducts,
        currentPage,
        productsPerPage,
      }),
    [
      filteredProducts,
      currentPage,
      productsPerPage,
    ]
  );

  const {
    cartCount,
    subtotal,
    shipping,
    total,
    amountLeftForFreeShipping,
    freeShippingProgress,
  } = useMemo(
    () =>
      getCartSummary({
        cart,
        freeShippingThreshold:
          FREE_SHIPPING_THRESHOLD,
        shippingCost: SHIPPING_COST,
      }),
    [cart]
  );

  const isMobileProductPageActive =
    isMobileProductModalViewport && Boolean(selectedProduct);

  const isHomeDiscoverySuspendedForProduct =
    discoveryOpen &&
    discoveryOriginSurfaceRef.current === "home" &&
    window.location.pathname.startsWith("/product/");

  const isHomeDiscoveryHistoryReturn =
    discoveryOpen &&
    window.history.state?.playniceDiscoveryOpen === true &&
    !window.location.pathname.startsWith("/product/");

  const {
    hasBlockingOverlay,
    showStickyCta,
  } = getOverlayVisibility({
    cartOpen,
    checkoutOpen,
    storyOpen,
    howItWorksOpen,
    faqOpen,
    privateSelectionOpen,
    catalogPreview,
    manifestoOpen,
    discoveryOpen,
    isHomeDiscoverySuspendedForProduct,
    discoveryBuilderOpen,
    view,
  });

  const scrollYRef = useRef(0);

/* =========================================
   EFFECTS
========================================= */
  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const syncMobileModalViewport = () =>
      setIsMobileProductModalViewport(media.matches);

    syncMobileModalViewport();
    media.addEventListener?.("change", syncMobileModalViewport);

    return () => media.removeEventListener?.("change", syncMobileModalViewport);
  }, []);

  useLayoutEffect(() => {
  const body = document.body;

  if (hasBlockingOverlay) {
    body.classList.add("overlay-lock");

    const lockY = window.scrollY || window.pageYOffset || 0;

    scrollYRef.current = lockY;

    body.style.position = "fixed";
    body.style.top = `-${lockY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
  } else {
    body.classList.remove("overlay-lock");

    const savedScrollY = Math.abs(parseInt(body.style.top || "0", 10));

    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    body.style.width = "";
    body.style.overflow = "";

    window.scrollTo(0, savedScrollY || scrollYRef.current || 0);
  }

  return () => {
    body.classList.remove("overlay-lock");

    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    body.style.width = "";
    body.style.overflow = "";
  };
}, [hasBlockingOverlay]);

  useEffect(() => {
    if (view !== "home" || closingVisible) return;

    const section = document.querySelector(".closing-section");
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setClosingVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -20px 0px"
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, [view, closingVisible]);

  useEffect(() => {
  if (view !== "home") {
    videoRef.current?.pause();
    setShouldLoadVideo(false);
    setIsVideoInView(false);
    return;
  }

  const videoFrame = videoFrameRef.current;
  if (!videoFrame) return;

  if (typeof IntersectionObserver === "undefined") {
    setShouldLoadVideo(true);
    setIsVideoInView(true);
    return;
  }

  const loadObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;

      setShouldLoadVideo(true);
      loadObserver.disconnect();
    },
    {
      threshold: 0.01,
      rootMargin: "320px 0px"
    }
  );

  const playbackObserver = new IntersectionObserver(
    ([entry]) => {
      setIsVideoInView(
        entry.isIntersecting && entry.intersectionRatio >= 0.12
      );
    },
    {
      threshold: [0, 0.12]
    }
  );

  loadObserver.observe(videoFrame);
  playbackObserver.observe(videoFrame);

  return () => {
    loadObserver.disconnect();
    playbackObserver.disconnect();
    videoRef.current?.pause();
  };
}, [view]);

useEffect(() => {
  const video = videoRef.current;
  if (!video || !shouldLoadVideo) return;

  if (!isVideoInView || userPausedVideoRef.current) {
    video.pause();
    return;
  }

  const playPromise = video.play();

  if (playPromise?.catch) {
    playPromise.catch(() => setIsVideoPaused(true));
  }
}, [currentVideo, isVideoInView, shouldLoadVideo]);

  useEffect(() => {
    try {
      window.localStorage.setItem("playnice_lang", lang);
    } catch {}

    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      if (cartOpen && cart.length > 0) {
        window.sessionStorage.setItem(
          CART_OPEN_SESSION_KEY,
          "1"
        );
      } else {
        window.sessionStorage.removeItem(
          CART_OPEN_SESSION_KEY
        );
      }
    } catch {}
  }, [cartOpen, cart.length]);

  useEffect(() => {
    if (
      window.location.pathname.startsWith("/product/") ||
      window.location.pathname.startsWith("/journal/")
    ) {
      return;
    }

  const nextUrl = buildManagedShopUrl({
    pathname: window.location.pathname,
    search: window.location.search,
    view,
    category,
    searchTerm,
    season,
    scentMood,
    sortBy,
    currentPage,
  });

  const currentUrl = `${window.location.pathname}${window.location.search}`;

  if (currentUrl !== nextUrl) {
    window.history.replaceState(window.history.state || {}, "", nextUrl);
  }
}, [
  view,
  category,
  searchTerm,
  season,
  scentMood,
  sortBy,
  currentPage
]);

  useEffect(() => {
    if (!hasMountedShopFiltersRef.current) {
      hasMountedShopFiltersRef.current = true;
      return;
    }

    if (isRestoringShopHistoryRef.current) {
      isRestoringShopHistoryRef.current = false;
      return;
    }

    setCurrentPage(1);
  }, [category, searchTerm, season, scentMood, sortBy]);

  useEffect(() => {
    if (!addedFeedback) return;
    const timer = setTimeout(() => setAddedFeedback(""), 1200);
    return () => clearTimeout(timer);
  }, [addedFeedback]);

  const checkoutTrackedRef = useRef(false);
  const cartTrackedRef = useRef(false);

useEffect(() => {
  if (!orderSuccessMessage) return;

  const timer = setTimeout(() => {
    setOrderSuccessMessage("");
  }, 2200);

  return () => clearTimeout(timer);
}, [orderSuccessMessage]);

useEffect(() => {
  if (!cartOpen) {
    cartTrackedRef.current = false;
    return;
  }

  if (
    cartTrackedRef.current ||
    cart.length === 0
  ) {
    return;
  }

  cartTrackedRef.current = true;

  trackEvent("view_cart", {
    currency: "EUR",
    value: getEcommerceValue(cart),
    items: buildEcommerceItems(cart),
  });
}, [cartOpen, cart]);

useEffect(() => {
  if (!checkoutOpen) {
    checkoutTrackedRef.current = false;
    return;
  }

  if (checkoutTrackedRef.current || cart.length === 0) {
    return;
  }

  checkoutTrackedRef.current = true;

  trackEvent("begin_checkout", {
    currency: "EUR",
    value: Number(subtotal),
    items: buildEcommerceItems(cart)
  });

  const alertPayload = {
    subtotal: Number(subtotal),
    shipping: Number(shipping),
    total: Number(total),
    language: lang,
    source: "shop",
    deviceId: getPlayNiceDeviceId(),
    items: cart.map((item) => ({
      name: item.name,
      size: item.size,
      quantity: Number(item.quantity || 1)
    }))
  };

  fetch("/api/checkout-alert", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(alertPayload)
  }).catch((error) => {
    console.warn("Checkout alert failed:", error);
  });

  trackMeta("InitiateCheckout", {
    ...buildMetaCatalogParams(cart),
    value: Number(subtotal),
    currency: "EUR"
  });
}, [checkoutOpen, cart, subtotal, shipping, total, lang]);

  useEffect(() => {
  if (heroPaused || heroSlides.length <= 1) return;

  const interval = setInterval(() => {
    const nextHeroIndex = (currentHero + 1) % heroSlides.length;
    showHeroSlideWhenReady(nextHeroIndex);
  }, 6000);

  return () => clearInterval(interval);
}, [
  heroPaused,
  heroSlides.length,
  currentHero,
  showHeroSlideWhenReady,
]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, totalPages]);

  useEffect(() => {
    const path = window.location.pathname + window.location.search;
    trackPageView(path || "/");
  }, []);

  useEffect(() => {
    let scrollEndTimer;
    let scrollFrame = null;

    const updateScrollState = () => {
      scrollFrame = null;

      const scrollY = window.scrollY;

      document.body.classList.toggle("scrolled", scrollY > 20);
      document.body.classList.add("is-scrolling");

      setShowBackToTop(scrollY > 600);

      window.clearTimeout(scrollEndTimer);

      scrollEndTimer = window.setTimeout(() => {
        document.body.classList.remove("is-scrolling");
      }, 180);
    };

    const handleScroll = () => {
      if (scrollFrame !== null) return;

      scrollFrame = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    return () => {
      window.clearTimeout(scrollEndTimer);

      if (scrollFrame !== null) {
        window.cancelAnimationFrame(scrollFrame);
      }

      window.removeEventListener("scroll", handleScroll);

      document.body.classList.remove("is-scrolling");
    };
  }, []);

useEffect(() => {
  if (selectedProduct) {
    setSelectedSize((currentSize) =>
      getProductPurchaseSelection(
        selectedProduct,
        currentSize
      ).activeSize
    );
  } else {
    setSelectedSize("");
  }
}, [selectedProduct]);

useEffect(() => {
  setNoteMapOpen(false);
}, [selectedProduct?.slug]);

useEffect(() => {
  return () => {
    if (productRequestOpenTimeoutRef.current) {
      clearTimeout(productRequestOpenTimeoutRef.current);
    }
  };
}, []);

useEffect(() => {
  try {
    const saved = localStorage.getItem("playnice_journal_feedback");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        setJournalFeedback(parsed);
      }
    }
  } catch (error) {
    console.error("Failed to restore journal feedback:", error);
  }
}, []);

useEffect(() => {
  setJournalVoteSuccess("");
}, [journalPageArticle]);

useEffect(() => {
  return () => {
    if (miniCartTimerRef.current) {
      clearTimeout(miniCartTimerRef.current);
    }
  };
}, []);

useEffect(() => {
  return () => {
    if (heroAutoplayResumeTimeoutRef.current) {
      clearTimeout(heroAutoplayResumeTimeoutRef.current);
    }
  };
}, []);

useEffect(() => {
  return () => {
    if (journalVoteSuccessTimeoutRef.current) {
      clearTimeout(journalVoteSuccessTimeoutRef.current);
    }

    if (journalFeedbackSuccessTimeoutRef.current) {
      clearTimeout(journalFeedbackSuccessTimeoutRef.current);
    }
  };
}, []);

useEffect(() => {
  const handleDesktopQuickViewFullProduct = (event) => {
    if (event?.detail?.source !== "discovery") return;

    window.history.replaceState(
      {
        ...(window.history.state || {}),
        playniceDiscoveryOpen: true,
        playniceDiscoveryQuery: discoveryQueryRef.current,
      },
      "",
      window.location.pathname + window.location.search
    );

    productOriginSurfaceRef.current = "discovery";
  };

  window.addEventListener(
    "playnice:desktop-quick-view-full-product",
    handleDesktopQuickViewFullProduct
  );

  return () => {
    window.removeEventListener(
      "playnice:desktop-quick-view-full-product",
      handleDesktopQuickViewFullProduct
    );
  };
}, []);

useEffect(() => {
  const handlePopState = () => {
    const pagePath =
      window.location.pathname + window.location.search;

    const isExplicitNavigation =
      window.history.state?.playniceExplicitNavigation === true;

    const returnToDiscovery =
      window.history.state?.playniceDiscoveryOpen === true &&
      !window.location.pathname.startsWith("/product/");

    if (isExplicitNavigation && !returnToDiscovery) {
      productOriginSurfaceRef.current = "";
      setDiscoveryOpen(false);
    }

    const productFromUrl = getProductFromCurrentUrl();

    if (productFromUrl) {
      setView(
        getProductOriginView(
          window.history.state
        )
      );

      openProductModal(productFromUrl, {
        updateUrl: false,
        changeView: false,
        originSurface: window.history.state?.productOriginSurface || ""
      });

      trackPageView(pagePath || "/");
      trackMeta("PageView");

      return;
    }

const journalArticleFromUrl =
  getJournalArticleFromCurrentUrl();

if (journalArticleFromUrl) {
  setView("journal");

  setJournalPageArticle(journalArticleFromUrl);

  setNoteMapOpen(false);
  setSelectedProduct(null);
  setSelectedSize("");
  setHasUserPickedSize(false);

  trackPageView(pagePath || "/");
  trackMeta("PageView");

  return;
}

    const nextView = getInitialView();
    if(nextView==="global-voices") {
      const isDirectory=/^\/global-voices\/?$/.test(window.location.pathname);
      const saved=window.history.state?.gvDirectoryScroll;
      gvPendingScrollRef.current=isDirectory&&Number.isFinite(saved)?saved:0;
    } else {gvPendingScrollRef.current=null;gvReturnScrollRef.current=null;}
    setCreatorSlug(window.location.pathname.match(/^\/global-voices\/([^/]+)\/?$/)?.[1] || "");

    if (nextView === "shop") {
      const restoredShopState = getInitialShopState();
      const currentShopFilters = shopFilterStateRef.current;

      const filtersWillChange =
        currentShopFilters.category !== restoredShopState.category ||
        currentShopFilters.searchTerm !== restoredShopState.searchTerm ||
        currentShopFilters.season !== restoredShopState.season ||
        currentShopFilters.scentMood !== restoredShopState.scentMood ||
        currentShopFilters.sortBy !== restoredShopState.sortBy;

      isRestoringShopHistoryRef.current = filtersWillChange;

      setCategory(restoredShopState.category);
      setSearchTerm(restoredShopState.searchTerm);
      setSeason(restoredShopState.season);
      setScentMood(restoredShopState.scentMood);
      setSortBy(restoredShopState.sortBy);
      setCurrentPage(restoredShopState.currentPage);
    }

    if (nextView !== "shop") {
      setHeroCollectionFilter(null);
      setHeroCollectionTitle("");
    }

    setNoteMapOpen(false);
      setSelectedProduct(null);
    setSelectedSize("");
    setHasUserPickedSize(false);

    setJournalPageArticle(null);

    setView(nextView);

    if (returnToDiscovery) {
      const restoredDiscoveryQuery =
        String(window.history.state?.playniceDiscoveryQuery || "").trim();

      productOriginSurfaceRef.current = "";
      discoveryOriginSurfaceRef.current = "home";

      if (restoredDiscoveryQuery) {
        setDiscoveryQuery(restoredDiscoveryQuery);
        discoverySearchHandlerRef.current?.(
          restoredDiscoveryQuery,
          "history-return"
        );
      }

      setDiscoveryOpen(true);
    }

    trackPageView(pagePath || "/");
    trackMeta("PageView");
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, []);

/* feedback helper */

const sendJournalFeedback = async (
  article,
  override = {},
  operation = "vote"
) => {
  const submission = getJournalFeedbackSubmission({
    feedback: journalFeedback,
    article,
    override,
    getArticleKey: getJournalArticleKey,
  });

  if (!submission) return false;

  const deviceId = getPlayNiceDeviceId();
  const payload = buildJournalFeedbackPayload({
    article,
    articleKey: submission.key,
    articleTitle: getJournalText(
      article?.title,
      lang
    ),
    vote: submission.vote,
    note: submission.note,
    lang,
    page: window.location.pathname,
    deviceId,
    timestamp: new Date().toISOString(),
  });

  try {
    const result = await submitCanonicalJournalFeedback(payload, operation);
    return result?.status === "ok";
  } catch (error) {
    console.error("Journal feedback submit failed:", error);
    return false;
  }
};

const getJournalSavedFeedback = (article) =>
  getJournalSavedFeedbackPure(
    journalFeedback,
    article,
    getJournalArticleKey
  );

const triggerJournalVoteSuccess = (vote) => {
  setJournalVoteSuccess(vote);

  if (journalVoteSuccessTimeoutRef.current) {
    clearTimeout(journalVoteSuccessTimeoutRef.current);
  }

  journalVoteSuccessTimeoutRef.current = setTimeout(() => {
    setJournalVoteSuccess("");
    journalVoteSuccessTimeoutRef.current = null;
  }, 1100);
};

const handleJournalFeedbackVote = async (article, vote) => {
  const {
    key,
    current,
    nextFeedback,
  } = updateJournalFeedbackVote({
    feedback: journalFeedback,
    article,
    vote,
    now: Date.now(),
    getArticleKey: getJournalArticleKey,
  });

  if (!key) return;

  setJournalFeedback(nextFeedback);

  try {
    localStorage.setItem(
      "playnice_journal_feedback",
      JSON.stringify(nextFeedback)
    );
  } catch (error) {
    console.error("Journal feedback storage failed:", error);
  }

  if (!vote) return;

  const feedbackSaved = await sendJournalFeedback(
    article,
    {
      vote,
      note: (current.note || "").trim()
    },
    "vote"
  );

  if (feedbackSaved) {
    triggerJournalVoteSuccess(vote);
    return;
  }

  setJournalFeedback((prev) => {
    const reverted = { ...prev };

    if (current && Object.keys(current).length > 0) {
      reverted[key] = current;
    } else {
      delete reverted[key];
    }

    try {
      localStorage.setItem(
        "playnice_journal_feedback",
        JSON.stringify(reverted)
      );
    } catch (error) {
      console.error("Journal feedback storage failed:", error);
    }

    return reverted;
  });

  console.error("Journal vote feedback was not saved.");
};

const handleJournalFeedbackNoteChange = (article, value) => {
  if (!getJournalArticleKey(article)) return;

  setJournalFeedback((prev) =>
    updateJournalFeedbackNote({
      feedback: prev,
      article,
      value,
      getArticleKey: getJournalArticleKey,
    })
  );
};

const handleJournalFeedbackSubmit = async (article) => {
  const key = getJournalArticleKey(article);
  if (!key) return;

  const current = journalFeedback[key] || {};
  const trimmedNote = (current.note || "").trim();

  if (!current.vote || !trimmedNote) return;

  const feedbackSaved = await sendJournalFeedback(
    article,
    {
      vote: current.vote,
      note: trimmedNote
    },
    "note"
  );

  if (!feedbackSaved) {
    console.error("Journal note feedback was not saved.");
    return;
  }

  setJournalFeedback((prev) => {
    const nextFeedback =
      clearSubmittedJournalNote({
        feedback: prev,
        article,
        now: Date.now(),
        getArticleKey: getJournalArticleKey,
      });

    try {
      localStorage.setItem(
        "playnice_journal_feedback",
        JSON.stringify(nextFeedback)
      );
    } catch (error) {
      console.error("Journal feedback storage failed:", error);
    }

    return nextFeedback;
  });

  setJournalFeedbackSuccess(true);

  if (journalFeedbackSuccessTimeoutRef.current) {
    clearTimeout(journalFeedbackSuccessTimeoutRef.current);
  }

  journalFeedbackSuccessTimeoutRef.current = setTimeout(() => {
    setJournalFeedbackSuccess(false);
    journalFeedbackSuccessTimeoutRef.current = null;
  }, 1200);
};

/* =========================================
   getPlayNiceDeviceId
========================================= */

const getPlayNiceDeviceId = () => {
  const storageKey = "playnice_device_id";

  try {
    const existingId = localStorage.getItem(storageKey);

    if (existingId) return existingId;

    const newId =
      window.crypto?.randomUUID?.() ||
      `pn_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    localStorage.setItem(storageKey, newId);

    return newId;
  } catch (error) {
    if (!fallbackDeviceIdRef.current) {
      fallbackDeviceIdRef.current =
        window.crypto?.randomUUID?.() ||
        `pn_fallback_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    }

    return fallbackDeviceIdRef.current;
  }
};

/* =========================================
   SEND SCENT REQUEST HEPLER
========================================= */

const sendScentRequest = async (
  fragranceName,
  source = "scent_request"
) => {
  if (source !== "scent_request") {
    return {
      status: "error",
      message: "Unsupported scent request source"
    };
  }

  try {
    return await submitCanonicalScentRequest({
      fragrance: fragranceName,
      lang,
      page: window.location.pathname,
      deviceId: getPlayNiceDeviceId()
    });
  } catch (error) {
    console.error("Scent request submit failed:", error);
    return {
      status: "error",
      message: String(error)
    };
  }
};

const getScentRequestMatchResult = (requestName) =>
  matchScentRequest(requestName, products);

const findExistingProductByRequest = (requestName) =>
  getScentRequestMatchResult(requestName).product;

const isAmbiguousScentRequest = (requestName) =>
  getScentRequestMatchResult(requestName).ambiguous;

const getAmbiguousScentRequestMessage = () =>
  lang === "sr"
    ? "Naziv je preširok — postoji više mogućih parfema. Unesite tačan naziv parfema koji tražite."
    : "This name is too broad — it could refer to several fragrances. Please enter the exact fragrance name.";

/* =========================================
   SCENT REQUEST HELPERS
========================================= */

const openProductFromRequest = (product) => {
  if (!product) return;

  if (productRequestOpenTimeoutRef.current) {
    clearTimeout(productRequestOpenTimeoutRef.current);
  }

  productRequestOpenTimeoutRef.current = setTimeout(() => {
    productRequestOpenTimeoutRef.current = null;
    openProductModal(product, {
      changeView: false,
      originSurface: "scent-request"
    });
  }, 450);
};

const getVisibleCommunityRequests = (requests) =>
  getVisibleCommunityRequestsPure(
    requests,
    getScentRequestMatchResult
  );

const mergeExistingCollectionRequests = (
  requests = [],
  existingRequests = []
) =>
  mergeExistingCollectionRequestsPure(
    requests,
    existingRequests,
    {
      findExistingProductByRequest,
      normalizeScentName,
    }
  );

const sortedExistingCollectionRequests = useMemo(
  () => sortExistingCollectionRequests(existingCollectionRequests),
  [existingCollectionRequests]
);

const getVoteCooldownMessage = (fragranceName, remainingDays) =>
  lang === "sr"
    ? `Hvala na podršci za ${fragranceName} ✦ Novi glas možeš dodati za ${remainingDays} dana.`
    : `Thanks for supporting ${fragranceName} ✦ You can vote for it again in ${remainingDays} days.`;

const handleCommunityRequestVote = async (requestName) => {
  if (communityVoteInFlightRef.current.has(requestName)) return;

  communityVoteInFlightRef.current.add(requestName);

  const rollbackOptimisticVote = () => {
    setCommunityRequests((prev) =>
      rollbackCommunityVote(prev, requestName)
    );
  };

  try {
    const existingProduct = findExistingProductByRequest(requestName);

    if (existingProduct) {
      setScentRequestStatus(
        lang === "sr"
          ? `Već deo PlayNice kolekcije ✦ Otvaramo ${existingProduct.name}.`
          : `Already in our collection ✦ Opening ${existingProduct.name}.`
      );

      openProductFromRequest(existingProduct);
      return;
    }

    if (isAmbiguousScentRequest(requestName)) {
      setScentRequestStatus(getAmbiguousScentRequestMessage());
      return;
    }

    // List voting is optimistic: the vote appears instantly in the UI while
    // Apps Script confirms it in the background. If the backend blocks or
    // rejects it, we roll the local count back and show the real reason.
    setCommunityRequests((prev) => {
      const {
        nextRequests,
        trends,
        topThreeEntries,
      } = getOptimisticCommunityVoteState(
        prev,
        requestName,
        getVisibleCommunityRequests
      );

      setCommunityRequestTrends(trends);
      setCommunityTopThreeEntries(topThreeEntries);

      return nextRequests;
    });

    setScentRequestStatus(
      lang === "sr"
        ? `Glas za ${requestName} je primljen ✦`
        : `Your vote for ${requestName} was received ✦`
    );

    const result = await sendScentRequest(requestName);

    if (result?.status === "blocked") {
      rollbackOptimisticVote();
      setScentRequestStatus(
        result.blockReason === "daily_limit"
          ? lang === "sr"
            ? `Iskoristio si 3 glasa u poslednja 24 sata. Novi glas možeš dodati za ${result.remainingHours || 1} h.`
            : `You've used 3 votes in the last 24 hours. You can vote again in ${result.remainingHours || 1}h.`
          : getVoteCooldownMessage(requestName, result.remainingDays)
      );
      return;
    }

    if (result?.status !== "ok") {
      rollbackOptimisticVote();
      setScentRequestStatus(
        lang === "sr"
          ? "Glas nije prošao. Probaj ponovo."
          : "Vote was not saved. Please try again."
      );
      return;
    }

    setScentRequestValue("");
  } finally {
    communityVoteInFlightRef.current.delete(requestName);
  }
};

const handleScentRequestSubmit = async (event) => {
  event.preventDefault();

  const fragranceName = scentRequestValue.trim();

  if (!fragranceName) {
    setScentRequestStatus(
      lang === "sr"
        ? "Upiši ime parfema koji želiš da probaš."
        : "Enter the fragrance you want to try."
    );
    return;
  }

  setScentRequestSubmitting(true);
  setScentRequestStatus("");

  try {
    const existingProduct = findExistingProductByRequest(fragranceName);

    if (existingProduct) {
    setScentRequestValue("");

    setScentRequestStatus(
      lang === "sr"
        ? `Već deo PlayNice kolekcije ✦ Otvaramo ${existingProduct.name}.`
        : `Already in our collection ✦ Opening ${existingProduct.name}.`
    );

    openProductFromRequest(existingProduct);
    return;
  }

    if (isAmbiguousScentRequest(fragranceName)) {
      setScentRequestStatus(getAmbiguousScentRequestMessage());
      return;
    }

    const result = await sendScentRequest(fragranceName);

    if (result?.status === "blocked") {
    setScentRequestStatus(
      result.blockReason === "daily_limit"
        ? lang === "sr"
          ? `Iskoristio si 3 glasa u poslednja 24 sata. Novi glas možeš dodati za ${result.remainingHours || 1} h.`
          : `You've used 3 votes in the last 24 hours. You can vote again in ${result.remainingHours || 1}h.`
        : lang === "sr"
          ? `Već si predložio ${fragranceName}. Možeš ponovo za ${result.remainingDays} dana.`
          : `You already requested ${fragranceName}. You can request it again in ${result.remainingDays} days.`
    );

    return;
  }

    if (result?.status !== "ok") {
      setScentRequestStatus(
        lang === "sr"
          ? "Predlog nije sačuvan. Probaj ponovo."
          : "Request was not saved. Please try again."
      );

      return;
    }

    setCommunityRequests((prev) =>
      upsertCommunityRequestVote(
        prev,
        fragranceName,
        normalizeScentName
      )
    );

    setScentRequestValue("");

    setScentRequestStatus(
      lang === "sr"
        ? "Dodato u community wishlist. Pratimo interesovanje."
        : "Added to the community wishlist. We’re listening."
    );
  } catch (error) {
    console.error("Scent request submit failed:", error);

    setScentRequestStatus(
      lang === "sr"
        ? "Nešto nije prošlo kako treba. Probaj ponovo."
        : "Something went wrong. Please try again."
    );
  } finally {
    setScentRequestSubmitting(false);
  }
};

/* =========================================
   getDiscountedPrice
========================================= */

const getDiscountedPrice = (price, percent) =>
  Number((price * (1 - percent / 100)).toFixed(2));

const getProductDiscountForSize = (product, size) => {
  if (!product?.discount) return null;
  return product.discount.size === size ? product.discount : null;
};

/* =========================================
   DERIVED DATA
========================================= */

const sortedJournalArticles = useMemo(
  () => sortJournalArticles(journalArticles),
  []
);

const {
  previousArticle: previousJournalArticle,
  nextArticle: nextJournalArticle,
} = getJournalNavigation({
  sortedArticles: sortedJournalArticles,
  activeArticle: journalPageArticle,
});

const journalPageRelatedProducts = journalPageArticle
  ? getRelatedJournalProducts(journalPageArticle)
  : [];

const {
  latestArticle: latestJournalArticle,
  latestArticleKey: latestJournalArticleKey,
  hasNewArticle: hasNewJournalArticle,
  unreadCount: journalUnreadCount,
} = getLatestJournalState({
  sortedArticles: sortedJournalArticles,
  seenLatestJournalKey,
});

const markLatestJournalAsSeen = () => {
  if (!latestJournalArticleKey) return;

  const keyToSave = String(latestJournalArticleKey);

  try {
    window.localStorage.setItem(JOURNAL_SEEN_KEY, keyToSave);
  } catch (error) {
    console.error("Failed to save seen journal article:", error);
  }

  setSeenLatestJournalKey(keyToSave);
};

const handleJournalOpen = () => {
  markLatestJournalAsSeen();
  setJournalPageArticle(null);
  switchView("journal");

  requestAnimationFrame(() => {
    smoothScrollToTop();
  });
};

const handleJournalArticleOpen = (article) => {
  if (!article) return;

  const slug = getJournalArticleSlug(article);

  if (!slug) return;

  setJournalPageArticle(article);

  if (String(article.id) === String(latestJournalArticleKey)) {
    markLatestJournalAsSeen();
  }

  setView("journal");

  const nextPath = `/journal/${slug}`;

  const currentPath =
    window.location.pathname + window.location.search;

  if (currentPath !== nextPath) {
    window.history.pushState({}, "", nextPath);

    trackPageView(nextPath);
    trackMeta("PageView");
  }

  requestAnimationFrame(() => {
    smoothScrollToTop();
  });
};

const handleJournalPageBack = () => {
  setJournalPageArticle(null);

  setView("journal");

  if (window.location.pathname !== "/journal") {
    window.history.pushState({}, "", "/journal");

    trackPageView("/journal");
    trackMeta("PageView");
  }

  requestAnimationFrame(() => {
    smoothScrollToTop();
  });
};

const announcementItems = useMemo(() => {
  const latestJournalTitle = latestJournalArticle
    ? getJournalText(latestJournalArticle.title, lang)
    : "";

  return buildAnnouncementItems({
    announcementItems: ANNOUNCEMENT_ITEMS,
    lang,
    hasNewShopProducts,
    hasNewJournalArticle,
    latestJournalArticle,
    latestJournalTitle,
    foreverAloeUrl,
    cartLength: cart.length,
    subtotal,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountLeftForFreeShipping,
    tr,
    formatPrice,
  });
}, [
  cart.length,
  subtotal,
  amountLeftForFreeShipping,
  tr,
  lang,
  hasNewShopProducts,
  hasNewJournalArticle,
  latestJournalArticle,
  latestJournalArticleKey,
]);

const announcementTrackRef = useAnnouncementTiming(announcementItems, view);

const handleAnnouncementItemClick = (item) => {
  if (item?.action === "openProduct" && item?.slug) {
  const product = products.find((p) => p.slug === item.slug);

  if (product) {
    openProductModal(product, {
      preferredSize: "10ml",
      userPickedSize: true,
      changeView: false,
    });
  }

  return;
}

  if (item?.action === "openShop") {
    goToShop();
    return;
  }
  if (item?.action === "openGlobalVoices") {
    if (gvNavigationEnabled) switchView("global-voices");
    return;
  }
  if (item?.action === "openExhibition") { switchView("exhibition"); return; }
  if (item?.action === "openJournal") { handleJournalOpen(); return; }
  if (item?.action === "openCommunity") { goToHomeSection(".community-requests-section"); return; }

  if (item?.action === "openLatestJournalArticle") {
    if (!latestJournalArticle) return;

    handleJournalArticleOpen(latestJournalArticle);
  }
};

const activeJournalFeedback = journalPageArticle
  ? getJournalSavedFeedback(journalPageArticle)
  : null;

const privateSelectionProducts = useMemo(() => {
  return products.filter((product) => wishlist.includes(product.id));
}, [products, wishlist]);

useEffect(() => {
  if (
    view !== "shop" ||
    selectedProduct ||
    !paginatedProducts.length
  ) {
    return;
  }

  trackProductListView({
    products: paginatedProducts,
    listId: "shop-grid",
    listName: "Shop Grid",
    signature: [
      currentPage,
      productsPerPage,
      ...paginatedProducts.map(
        (product) => product.id
      ),
    ].join("|"),
  });
}, [
  view,
  selectedProduct,
  paginatedProducts,
  currentPage,
  productsPerPage,
]);

useEffect(() => {
  if (
    view !== "home" ||
    selectedProduct
  ) {
    return;
  }

  trackProductListView({
    products: homeBestsellerProducts,
    listId: "home-bestsellers",
    listName: "Home Bestsellers",
    signature:
      homeBestsellerProducts
        .map((product) => product.id)
        .join("|"),
  });

  trackProductListView({
    products: newArrivalProducts,
    listId: "home-just-in",
    listName: "Home Just In",
    signature:
      newArrivalProducts
        .map((product) => product.id)
        .join("|"),
  });
}, [
  view,
  selectedProduct,
  homeBestsellerProducts,
  newArrivalProducts,
]);

useEffect(() => {
  if (
    !discoveryOpen ||
    !visibleDiscoveryResults.length
  ) {
    return;
  }

  const listProducts =
    visibleDiscoveryResults.map(
      (result) => result.product
    );

  trackProductListView({
    products: listProducts,
    listId:
      "fragrance-intelligence-results",
    listName:
      "Fragrance Intelligence Results",
    signature: [
      discoveryQuery,
      discoveryPage,
      ...listProducts.map(
        (product) => product.id
      ),
    ].join("|"),
  });
}, [
  discoveryOpen,
  visibleDiscoveryResults,
  discoveryQuery,
  discoveryPage,
]);

useEffect(() => {
  if (
    !privateSelectionOpen ||
    !privateSelectionProducts.length
  ) {
    return;
  }

  trackProductListView({
    products: privateSelectionProducts,
    listId: "private-selection",
    listName: "Private Selection",
    signature:
      privateSelectionProducts
        .map((product) => product.id)
        .join("|"),
  });
}, [
  privateSelectionOpen,
  privateSelectionProducts,
]);

const goToShop = () => {
  const heroSelectionActive = Boolean(
    heroCollectionFilter?.length || heroCollectionTitle
  );

  if (heroSelectionActive) {
    setHeroCollectionFilter(null);
    setHeroCollectionTitle("");
    setCurrentPage(1);
  }

  switchView("shop", {
    scrollTop: view !== "shop"
  });

  if (view === "shop" && heroSelectionActive) {
    requestAnimationFrame(() => {
      smoothScrollToTop();
    });
  }
};

const [smartCtaVibe, setSmartCtaVibe] = useState(null);
const [smartCtaStats, setSmartCtaStats] = useState(
  SMART_CTA_INITIAL_STATS
);

const handleSmartStickyClick = useCallback(
  (moodId) => {
    if (moodId) {
      setScentMood(moodId);
    }

    requestAnimationFrame(() => {
      goToShop();
    });
  },
  [goToShop, setScentMood]
);

const applyCommerceOverlayTransition = (action) => {
  const next = getCommerceOverlayTransition({
    cartOpen,
    checkoutOpen,
    isSubmittingOrder,
    action,
  });

  setCartOpen(next.cartOpen);
  setCheckoutOpen(next.checkoutOpen);
};

const openCartOverlay = () =>
  applyCommerceOverlayTransition("open-cart");

const toggleCartOverlay = () =>
  applyCommerceOverlayTransition("toggle-cart");

const openCheckout = () => {
  if (checkoutAutoCloseTimeoutRef.current) {
    clearTimeout(checkoutAutoCloseTimeoutRef.current);
    checkoutAutoCloseTimeoutRef.current = null;
  }

  setOrderSuccessMessage("");
  applyCommerceOverlayTransition("open-checkout");
};

const stickyCtaData = useMemo(
  () =>
    buildStickyCtaData({
      cartCount,
      total,
      wishlistCount: wishlist.length,
      view,
      filteredProductsCount: filteredProducts.length,
      tr,
      lang,
      smartCtaVibe,
      formatPrice,
      onCheckout: openCheckout,
      onOpenPrivateSelection: () =>
        setPrivateSelectionOpen(true),
      onSmartClick: handleSmartStickyClick,
    }),
  [
    cartCount,
    total,
    wishlist.length,
    view,
    filteredProducts.length,
    tr,
    lang,
    smartCtaVibe,
    handleSmartStickyClick,
  ]
);

const stickyCtaJournalHasNew = journalUnreadCount > 0;

const handleStickyCtaJournalClick = (event) => {
  event.stopPropagation();
  handleJournalOpen();
};

  /* =========================================
     ACTIONS
  ========================================= */
const routeForView = (nextView) => {
  if (nextView === "shop") return "/shop";
  if (nextView === "journal") return "/journal";
  if (nextView === "exhibition") return "/exhibition";
  if (nextView === "global-voices") return "/global-voices";
  return "/";
};

const switchView = (nextView, options = {}) => {
  const { scrollTop = true } = options;

  if (
    productOriginSurfaceRef.current === "discovery" &&
    window.location.pathname.startsWith("/product/")
  ) {
    productOriginSurfaceRef.current = "";
    setDiscoveryOpen(false);
  }

  if (selectedProduct) {
    setSelectedProduct(null);
    setSelectedSize("");
    setHasUserPickedSize(false);
    setNoteMapOpen(false);
  }
  const nextCreatorSlug = nextView === "global-voices" ? (options.creatorSlug || "") : "";
  const nextPath = routeForView(nextView) + (nextCreatorSlug ? `/${nextCreatorSlug}` : "");
  const gvInternal = view==="global-voices" && nextView==="global-voices";
  if(gvInternal && !creatorSlug && nextCreatorSlug && /^\/global-voices\/?$/.test(window.location.pathname)){
    gvReturnScrollRef.current=window.scrollY;
    window.history.replaceState({...window.history.state,gvDirectoryScroll:window.scrollY},"",window.location.href);
  }
  if(gvInternal && creatorSlug && !nextCreatorSlug && gvReturnScrollRef.current!==null){
    gvPendingScrollRef.current=gvReturnScrollRef.current;
  } else if(nextView==="global-voices" && nextPath!==window.location.pathname){gvPendingScrollRef.current=0;}
  if(nextView!=="global-voices"){gvReturnScrollRef.current=null;gvPendingScrollRef.current=null;}
  setCreatorSlug(nextCreatorSlug);
  const isSameView = view === nextView;
  const hasRouteChanged = window.location.pathname !== nextPath || (nextView === "global-voices" && !!window.location.search);

  if (nextView !== "shop") {
    setHeroCollectionFilter(null);
    setHeroCollectionTitle("");
  }

  if (!isSameView) {
    setView(nextView);
  }

  if (hasRouteChanged) {
    window.history.pushState(gvInternal&&!nextCreatorSlug&&gvPendingScrollRef.current!==null?{gvDirectoryScroll:gvPendingScrollRef.current}:{}, "", nextPath);

    trackPageView(nextPath);
    trackMeta("PageView");
  }

  if (scrollTop && nextView!=="global-voices" && (!isSameView || hasRouteChanged)) {
    requestAnimationFrame(() => {
      smoothScrollToTop();
    });
  }
};

const handleJournalLinkClick = (link) => {
  if (!link) return;

  const action = String(link.action || "").trim();
  const url = String(link.url || "").trim();

  // External link — YouTube, IMDb itd.
  if (url && /^https?:\/\//i.test(url)) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }

  // Interni Journal link može koristiti action ili stari url format
  const target = action || url;

  if (!target) return;

  // Kod navigacije iz Journala ne vraćamo staru scroll poziciju
  scrollYRef.current = 0;

  // Community / Scent Request
  if (target === "scent-request") {
    switchView("home", { scrollTop: false });

    window.setTimeout(() => {
      document
        .querySelector(".scent-request-panel")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 220);

    return;
  }

  // Shop / Home
  if (target === "shop" || target === "home") {
    switchView(target);
    return;
  }
};

const goHome = () => {
  if (view === "home" && !isMobileProductPageActive) {
    smoothScrollToTop();
    return;
  }

  switchView("home");
};

const goToHomeSection = (selector, block = "start") => {
  const isAlreadyHome = view === "home";

  switchView("home", { scrollTop: false });

  window.setTimeout(() => {
    document.querySelector(selector)?.scrollIntoView({
      behavior: "smooth",
      block
    });
  }, isAlreadyHome ? 0 : 220);
};

  const toggleWishlist = (productId) => {
    const isAdding = !wishlist.includes(productId);

    setWishlist((prev) => {
      let updated;

      if (prev.includes(productId)) {
        updated = prev.filter((id) => id !== productId);
      } else {
        updated = [...prev, productId];
      }

      try {
  window.localStorage.setItem("playnice_wishlist", JSON.stringify(updated));
} catch {}
      return updated;
    });

    if (isAdding) {
      setSprayingWishlistId(productId);
      setTimeout(() => {
        setSprayingWishlistId((current) =>
          current === productId ? null : current
        );
      }, 650);
    }
  };

  const openCatalogPreview = (url) => {
    setCatalogPreview(url);
  };

  const closeCatalogPreview = () => {
    setCatalogPreview(null);
  };

  const bumpHeroAutoplay = () => {
    setHeroPaused(true);

    if (heroAutoplayResumeTimeoutRef.current) {
      clearTimeout(heroAutoplayResumeTimeoutRef.current);
    }

    heroAutoplayResumeTimeoutRef.current = setTimeout(() => {
      if (!heroHoveredRef.current) {
        setHeroPaused(false);
      }

      heroAutoplayResumeTimeoutRef.current = null;
    }, 220);
  };

  const nextHeroSlide = () => {
    bumpHeroAutoplay();

    const nextHeroIndex = (currentHero + 1) % heroSlides.length;
    showHeroSlideWhenReady(nextHeroIndex);
  };

  const prevHeroSlide = () => {
    bumpHeroAutoplay();

    const previousHeroIndex =
      (currentHero - 1 + heroSlides.length) % heroSlides.length;

    showHeroSlideWhenReady(previousHeroIndex);
  };

  const goToHeroSlide = (index) => {
    if (index === currentHero) return;

    bumpHeroAutoplay();
    showHeroSlideWhenReady(index);
  };

  const showFeedback = (text) => {
    setAddedFeedback(text);
  };

  const isAtStockLimit = (product,size) =>
    assessCartQuantityCap(cart,product?.id,size,previewCapForProduct(product)).blocked ||
    isStockDecisionBlocked(product,cart,size);
  // Temporary anti-double-click pause stays in the add/update handlers.
  // Only a confirmed stock cap may disable or visually dim the UI control.
  const canAddDecant = (product,size) =>
    !isAtStockLimit(product,size);

  const [, setInventoryCheckRevision] = useState(0);
  useEffect(() => {
    const handler=()=>setInventoryCheckRevision((n)=>n+1);
    window.addEventListener("playnice:stock-decision-updated",handler);
    return ()=>window.removeEventListener("playnice:stock-decision-updated",handler);
  }, []);

  useEffect(() => {
    for(const item of cart){
      const product=products.find((p)=>p.id===item.id);
      if(product) {
        void warmStockDecision(product,cart,item.size);
        void warmPurchaseCapPolicy(product);
      }
    }
    if(selectedProduct){
      void warmPurchaseCapPolicy(selectedProduct);
      for(const size of Object.keys(selectedProduct.sizes||{}))
        void warmStockDecision(selectedProduct,cart,size);
    }
  }, [cart,selectedProduct]);

  useEffect(() => {
    const refresh=()=>{
      for(const item of cart){
        const product=products.find(p=>p.id===item.id);
        if(product){
          void warmPurchaseCapPolicy(product);
          void warmStockDecision(product,cart,item.size);
        }
      }
      if(selectedProduct){
        void warmPurchaseCapPolicy(selectedProduct);
        for(const size of Object.keys(selectedProduct.sizes||{}))
          void warmStockDecision(selectedProduct,cart,size);
      }
    };
    const interval=window.setInterval(refresh,8000);
    window.addEventListener("focus",refresh);
    return ()=>{
      window.clearInterval(interval);
      window.removeEventListener("focus",refresh);
    };
  },[cart,selectedProduct]);

  useEffect(() => {
    window.dispatchEvent(new Event("playnice:cart-quantity-updated"));
  }, [cart]);

  const addToCart = (
  product,
  size,
  customPrice = null,
  customLabel = null,
  options = {}
) => {
  const { showToast = true, showMiniPreview = true } = options;

  const addLimit = previewCapForProduct(product);
  if(isStockDecisionPending(product))return false;
  if (assessCartQuantityCap(cart, product.id, size, addLimit).blocked ||
      isStockDecisionBlocked(product,cart,size)) {
    showFeedback(lang === "sr"
      ? "Dostignuta je maksimalna količina za ovaj parfem."
      : "Maximum quantity reached for this fragrance.");
    return false;
  }

  const key = `${product.id}-${size}-${customLabel || ""}`;
  const price = customPrice ?? product.sizes[size];
  const label = customLabel || size;

  const discoveryAttribution = discoveryAttributionRef.current;
  const productAttribution =
    options.analyticsContext ||
    productAttributionRef.current;

  const isProductAttributed =
    productAttribution?.productId === product.id &&
    (
      options.analyticsContext ||
      Date.now() -
        Number(productAttribution?.openedAt || 0) <=
        30 * 60 * 1000
    );

  const isDiscoveryAttributed =
    discoveryAttribution?.productId === product.id &&
    Date.now() - discoveryAttribution.clickedAt <= 30 * 60 * 1000;

  if (isDiscoveryAttributed) {
    trackEvent("discovery_add_to_cart", {
      lang,
      product_id: String(product.id),
      product_slug: product.slug || "",
      product_name: product.name,
      rank: discoveryAttribution.rank,
      match: discoveryAttribution.match,
      selected_size: label,
      selected_price: Number(price),
      search_source: discoveryAttribution.searchSource || "unknown",
      category: discoveryAttribution.category || "none",
      gender: discoveryAttribution.gender || "none",
      has_budget: discoveryAttribution.hasBudget || "no",
      has_reference: discoveryAttribution.hasReference || "no",
      has_exclusions: discoveryAttribution.hasExclusions || "no",
    });
  }

  trackEvent("add_to_cart", {
    currency: "EUR",
    value: Number(price),
    items: [
      buildEcommerceItem(
        {
          ...product,
          analyticsOrigin:
            isProductAttributed
              ? productAttribution.origin || "direct"
              : "direct",
          analyticsListId:
            isProductAttributed
              ? productAttribution.listId || ""
              : "",
          analyticsListName:
            isProductAttributed
              ? productAttribution.listName || ""
              : "",
          analyticsListIndex:
            isProductAttributed
              ? productAttribution.listIndex ?? null
              : null,
        },
        {
          item_variant: label,
          price,
          quantity: 1,
        }
      )
    ]
  });

  trackMeta("AddToCart", {
    ...buildMetaCatalogParams([{ id: product.id, quantity: 1 }]),
    content_name: `${product.name} ${label}`,
    content_category: product.category,
    value: Number(price),
    currency: "EUR"
  });

  // Optional passive observer: currently disabled, must never alter a cart mutation.
  observeInventoryCartIntent({
    source: "ADD_TO_CART",
    product,
    size,
    cart,
    extraCount: 1
  });

  setCart((prev) => {
    // Functional guard also protects against fast repeated taps before render.
    if (assessCartQuantityCap(prev, product.id, size, addLimit).blocked ||
        isStockDecisionBlocked(product,prev,size)) return prev;
    const existing = prev.find((item) => item.key === key);

    if (existing) {
      return prev.map((item) =>
        item.key === key
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [
      ...prev,
      {
        key,
        id: product.id,
        name: product.name,
        image: product.image,
        size: label,
        price,
        quantity: 1,

        analyticsSource: isDiscoveryAttributed
          ? "fragrance_intelligence"
          : "standard",

        analyticsOrigin: isProductAttributed
          ? productAttribution.origin || "direct"
          : "direct",

        analyticsListId: isProductAttributed
          ? productAttribution.listId || ""
          : "",

        analyticsListName: isProductAttributed
          ? productAttribution.listName || ""
          : "",

        analyticsListIndex: isProductAttributed
          ? productAttribution.listIndex ?? null
          : null,

        discoveryRank: isDiscoveryAttributed
          ? discoveryAttribution.rank
          : null,

        discoveryMatch: isDiscoveryAttributed
          ? discoveryAttribution.match
          : null,

        discoverySearchSource: isDiscoveryAttributed
          ? discoveryAttribution.searchSource
          : null,
      }
    ];
  });

  if (showMiniPreview) {
    setMiniCartPreview({
      key,
      id: product.id,
      name: product.name,
      image: product.image,
      size: label,
      price
    });

    setMiniCartPreviewId((prev) => prev + 1);

    if (miniCartTimerRef.current) {
      clearTimeout(miniCartTimerRef.current);
    }

    miniCartTimerRef.current = setTimeout(() => {
      setMiniCartPreview(null);
      miniCartTimerRef.current = null;
    }, 1700);
  }

  if (showToast && !showMiniPreview) {
    showFeedback(`${product.name} ${tr.addedToCart}`);
  }
  noteInventoryCartClick(product);
  return true;
};

/* =========================================
   DISCOVERY SET HELPER
========================================= */

const discoveryProducts = getDiscoveryProducts(
  products,
  activeDiscoveryConfig
);

const {
  subtotal: discoverySubtotal,
  bundlePrice: discoveryBundlePrice,
  savings: discoverySavings,
} = calculateDiscoverySetTotals(
  discoverySelected,
  activeDiscoveryConfig,
  DISCOVERY_DISCOUNT
);

const openDiscoveryBuilder = (type = "designerNiche") => {
  if (!DISCOVERY_CONFIGS[type]) return;

  setDiscoveryType(type);
  setDiscoverySelected([]);
  setDiscoveryBuilderOpen(true);
};

const toggleDiscoveryProduct = (product) => {
  setDiscoverySelected((prev) =>
    toggleDiscoverySelection(
      prev,
      product,
      DISCOVERY_REQUIRED_COUNT
    )
  );
};

const addDiscoverySetToCart = () => {
  if (discoverySelected.length !== DISCOVERY_REQUIRED_COUNT) return;

  const bundleItem = buildDiscoveryBundleItem({
    selectedProducts: discoverySelected,
    config: activeDiscoveryConfig,
    requiredCount: DISCOVERY_REQUIRED_COUNT,
    bundlePrice: discoveryBundlePrice,
  });

  const bundleKey = bundleItem.key;
  const bundleSize = bundleItem.size;
  const bundleName = bundleItem.name;

  trackEvent("add_to_cart", {
    currency: "EUR",
    value: Number(discoveryBundlePrice),

    items: [
      buildEcommerceItem(bundleItem, {
        item_id: bundleKey,
        item_name: bundleName,
        item_variant: bundleSize,
        item_category: "Discovery Set",
        price: discoveryBundlePrice,
        quantity: 1,
      })
    ]
  });

  trackMeta("AddToCart", {
    ...buildMetaCatalogParams([bundleItem]),
    content_name: bundleName,
    content_category: "Discovery Set",
    value: Number(discoveryBundlePrice),
    currency: "EUR"
  });

  setCart((prev) =>
    addOrIncrementCartItem(prev, bundleItem)
  );

  setDiscoveryBuilderOpen(false);
  openCartOverlay();
  setDiscoverySelected([]);
};

const triggerInlineAddedFeedback = (productId, size) => {
  const key = `${productId}-${size}`;
  setInlineAddedKey(key);

  setTimeout(() => {
    setInlineAddedKey((current) => (current === key ? null : current));
  }, 1300);
};

const getDirectPurchaseProduct = (product, size) =>
  getDirectPurchaseProductPure(
    product,
    size
  );

useEffect(() => {
  return registerProductActions({
    selectSize: (_product, size) => {
      if (!size) return;

      setSelectedSize(size);
      setHasUserPickedSize(true);
    },

    isWishlisted: (productId) => {
      return wishlist.includes(productId);
    },

    toggleWishlist: (productId) => {
      toggleWishlist(productId);
    },

    canAddToCart: (product, size) => !product || !size || canAddDecant(product, size),
    isAtStockLimit: (product,size)=>isAtStockLimit(product,size),
    warmInventoryDecision: (product, size) => {
      void warmPurchaseCapPolicy(product);
      return warmStockDecision(product,cart,size);
    },

    addToCart: (
      product,
      size,
      analyticsContext = null
    ) => {
      if (!product || !size) return false;

      const productForCart =
        getDirectPurchaseProduct(product, size);

      return addToCart(
        productForCart,
        size,
        null,
        null,
        {
          analyticsContext,
          showToast: false,
          showMiniPreview: true,
        }
      );
    },

    buyNow: (product, size) => {
      if (!product || !size) return;

      const productForCart =
        getDirectPurchaseProduct(product, size);

      addToCart(
        productForCart,
        size,
        null,
        null,
        {
          showToast: false,
          showMiniPreview: false,
        }
      );

      setMiniCartPreview(null);
      openCheckout();
    },

    findSimilar: (product) => {
      handleFindSimilarWithFI(product);
    },
  });
});

const addHeroBottleToCart = () => {
  const heroProduct = {
    id: 999,
    name: "Afnan 9PM Rebel",
    image: "/hero/hero-bottle.png",
    sizes: { "100ml": 39.5 }
  };

  addToCart(heroProduct, "100ml", 39.5, "100ml Full Bottle");
  openCartOverlay();
};

  const updateQuantity = (key, delta) => {
    const increasing = Number(delta) > 0;
    const target = increasing ? cart.find((candidate) => candidate.key === key) : null;
    const targetProduct = target && products.find((candidate) => candidate.id === target.id);
    const targetLimit = targetProduct ? previewCapForProduct(targetProduct) : null;
    if (increasing && target && isStockDecisionPending(targetProduct))return;
    if (increasing && target &&
        (assessCartQuantityCap(cart, target.id, target.size, targetLimit, Number(delta)).blocked ||
        (Number(delta)===1 && isStockDecisionBlocked(targetProduct,cart,target.size)))) return;
    if (Number(delta) > 0) {
      const item = cart.find((candidate) => candidate.key === key);
      const product = item && products.find((candidate) => candidate.id === item.id);
      if (item && product) observeInventoryCartIntent({
        source: "CART_QUANTITY", product, size: item.size,
        cart, extraCount: Number(delta)
      });
    }
    if (Number(delta) < 0) {
      const item = cart.find(
        (candidate) =>
          candidate.key === key
      );

      if (item) {
        trackEvent("remove_from_cart", {
          currency: "EUR",
          value: Number(item.price),
          items: [
            buildEcommerceItem(item, {
              quantity: 1,
            }),
          ],
        });
      }
    }

    setCart((prev) => {
      if (increasing) {
        const current = prev.find((candidate) => candidate.key === key);
        if (current && (assessCartQuantityCap(prev, current.id, current.size, targetLimit, Number(delta)).blocked ||
          (Number(delta)===1 && isStockDecisionBlocked(targetProduct,prev,current.size)))) return prev;
      }
      return updateCartItemQuantity(prev, key, delta);
    })
    if(increasing && targetProduct)noteInventoryCartClick(targetProduct);;
  };

  const removeFromCart = (key) => {
    const item = cart.find(
      (candidate) =>
        candidate.key === key
    );

    if (item) {
      trackEvent("remove_from_cart", {
        currency: "EUR",
        value:
          Number(item.price) *
          Number(item.quantity || 1),
        items: [
          buildEcommerceItem(item),
        ],
      });
    }

    setCart((prev) =>
      removeCartItem(
        prev,
        key
      )
    );
  };

  const handleCheckoutInput = (e) => {
    const { name, value } = e.target;
    setCheckoutForm((prev) => ({ ...prev, [name]: value }));
  };
  const checkoutEmailInvalid =
    Boolean(checkoutForm.email.trim()) &&
    (checkoutEmailTouched || checkoutForm.email.includes("@")) &&
    !isValidEmail(checkoutForm.email);

  const handleInternationalEnquiry = async () => {
  if (!acquireSubmissionLock(checkoutSubmissionInFlightRef)) {
    return;
  }

  if (cart.length === 0) {
    alert(tr.noItemsCart || (lang === "sr" ? "Korpa je prazna." : "Your cart is empty."));
    releaseSubmissionLock(checkoutSubmissionInFlightRef);
    return;
  }

  if (
    !checkoutForm.firstName.trim() ||
    !checkoutForm.lastName.trim() ||
    !checkoutForm.email.trim() ||
    !checkoutForm.phone.trim() ||
    !checkoutForm.country.trim() ||
    !checkoutForm.city.trim() ||
    (
      checkoutForm.country === "OTHER" &&
      !checkoutForm.otherCountry?.trim()
    )
  ) {
    alert(
      lang === "sr"
        ? "Molimo unesite ime, prezime, email, telefon, zemlju i grad."
        : "Please enter your first name, last name, email, phone, country and city."
    );
    releaseSubmissionLock(checkoutSubmissionInFlightRef);
    return;
  }

  if (!isValidEmail(checkoutForm.email)) {
    alert(
      lang === "sr"
        ? "Molimo unesite ispravnu email adresu."
        : "Please enter a valid email address."
    );
    releaseSubmissionLock(checkoutSubmissionInFlightRef);
    return;
  }

  setIsSubmittingOrder(true);

  try {
    const payload = {
      type: "international_enquiry",
      customer: {
        firstName: checkoutForm.firstName.trim(),
        lastName: checkoutForm.lastName.trim(),
        email: checkoutForm.email.trim(),
        phone: checkoutForm.phone.trim(),
        country: checkoutForm.country,
        countryLabel:
          checkoutForm.country === "OTHER"
            ? checkoutForm.otherCountry.trim()
            : selectedCheckoutCountryLabel,
        city: checkoutForm.city.trim(),
        address: checkoutForm.address.trim(),
        note: checkoutForm.note.trim()
      },
      items: cart,
      subtotal,
      shippingStatus: "to_be_confirmed",
      totalStatus: "products_only_not_final",
      language: lang,
      source: "checkout_international_enquiry",
      page: window.location.href,
      createdAt: new Date().toISOString()
    };

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error("International enquiry request failed");
    }

    const result = await response.json();

    if (
      !result?.success ||
      !result?.enquiryReceived ||
      !result?.enquiryId
    ) {
      throw new Error("International enquiry was not confirmed by checkout API");
    }

    setOrderSuccessMessage(
      lang === "sr"
        ? "Upit je poslat. Proverićemo mogućnost dostave van Crne Gore i javiti vam se uskoro."
        : "Your enquiry has been sent. We’ll check delivery outside Montenegro and get back to you soon."
    );

    if (checkoutAutoCloseTimeoutRef.current) {
      clearTimeout(checkoutAutoCloseTimeoutRef.current);
    }

    checkoutAutoCloseTimeoutRef.current = setTimeout(() => {
      setCheckoutOpen(false);

      setCheckoutForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        country: "ME",
        otherCountry: "",
        city: "",
        address: "",
        note: ""
      });

      checkoutAutoCloseTimeoutRef.current = null;
    }, 2200);
  } catch (error) {
    alert(
      lang === "sr"
        ? "Došlo je do greške pri slanju upita. Molimo pokušajte ponovo ili nas kontaktirajte direktno."
        : "Something went wrong while sending your enquiry. Please try again or contact us directly."
    );
  } finally {
    releaseSubmissionLock(checkoutSubmissionInFlightRef);
    setIsSubmittingOrder(false);
  }
};

const handlePlaceOrder = async () => {
  if (!isMontenegroOrder) {
    handleInternationalEnquiry();
    return;
  }

  if (!acquireSubmissionLock(checkoutSubmissionInFlightRef)) {
    return;
  }

  if (cart.length === 0) {
    alert(tr.emptyCartAlert);
    releaseSubmissionLock(checkoutSubmissionInFlightRef);
    return;
  }

  if (
    !checkoutForm.firstName.trim() ||
    !checkoutForm.lastName.trim() ||
    !checkoutForm.email.trim() ||
    !checkoutForm.phone.trim() ||
    !checkoutForm.city.trim() ||
    !checkoutForm.address.trim()
  ) {
    alert(tr.fillRequired);
    releaseSubmissionLock(checkoutSubmissionInFlightRef);
    return;
  }

  if (!isValidEmail(checkoutForm.email)) {
    alert(
      lang === "sr"
        ? "Molimo unesite ispravnu email adresu."
        : "Please enter a valid email address."
    );
    releaseSubmissionLock(checkoutSubmissionInFlightRef);
    return;
  }

  setIsSubmittingOrder(true);

  try {
    const emailRecommendations =
      buildCheckoutEmailRecommendations(
        cart,
        products,
        3
      );

    const payload = {
      type: "order",
      customer: {
        firstName: checkoutForm.firstName.trim(),
        lastName: checkoutForm.lastName.trim(),
        email: checkoutForm.email.trim(),
        phone: checkoutForm.phone.trim(),
        country: checkoutForm.country,
        countryLabel: selectedCheckoutCountryLabel,
        city: checkoutForm.city.trim(),
        address: checkoutForm.address.trim(),
        note: checkoutForm.note.trim()
      },
      items: cart,
      recommendations: emailRecommendations,
      subtotal,
      shipping,
      total,
      language: lang,
      source: "checkout_order",
      deviceId: getPlayNiceDeviceId(),
      page: window.location.href,
      createdAt: new Date().toISOString()
    };

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (response.status === 409) {
      alert(
        lang === "sr"
          ? "Dostignuta je maksimalna količina za ovaj parfem. Možete nastaviti kupovinu sa već dodatom količinom."
          : "The maximum quantity for this fragrance has been reached. You can continue shopping with the quantity already in your cart."
      );
      return;
    }
    if (!response.ok) {
      throw new Error("Checkout request failed");
    }

    const result = await response.json();

    if (!isConfirmedOrderResult(result)) {
      throw new Error("Order was not confirmed by checkout API");
    }

    const discoveryPurchasedItems = cart.filter(
      (item) => item.analyticsSource === "fragrance_intelligence"
    );

    if (discoveryPurchasedItems.length > 0) {
      const discoveryPurchaseValue = discoveryPurchasedItems.reduce(
        (sum, item) =>
          sum + Number(item.price) * Number(item.quantity || 1),
        0
      );

      trackEvent("discovery_purchase", {
        transaction_id: String(result.orderId),
        currency: "EUR",
        discovery_item_count: discoveryPurchasedItems.reduce(
          (sum, item) => sum + Number(item.quantity || 1),
          0
        ),
        discovery_value: Number(discoveryPurchaseValue.toFixed(2)),
        total_order_value: Number(subtotal),
        search_source:
          discoveryPurchasedItems[0]?.discoverySearchSource || "unknown",
        product_slugs: discoveryPurchasedItems
          .map((item) => {
            const product = products.find(
              (candidate) => candidate.id === item.id
            );

            return product?.slug || String(item.id);
          })
          .join("|"),
      });
    }

    discoveryPurchasedItems.forEach((item) => {
      const product = products.find(
        (candidate) => candidate.id === item.id
      );

      trackEvent("discovery_purchase_item", {
        transaction_id: String(result.orderId),
        currency: "EUR",

        product_id: String(item.id),
        product_slug: product?.slug || String(item.id),
        product_name: item.name,

        rank: Number(item.discoveryRank || 0),
        match: Number(item.discoveryMatch || 0),

        selected_size: item.size || "none",
        selected_price: Number(item.price),

        quantity: Number(item.quantity || 1),
        item_value:
          Number(item.price) * Number(item.quantity || 1),

        search_source:
          item.discoverySearchSource || "unknown",
      });
    });

    trackEvent("purchase", {
      transaction_id: String(result.orderId),
      currency: "EUR",
      value: Number(subtotal),
      shipping: Number(shipping),
      items: buildEcommerceItems(cart)
    });

    trackMeta("Purchase", {
      ...buildMetaCatalogParams(cart),
      value: Number(subtotal),
      currency: "EUR"
    });

    setOrderSuccessMessage(tr.orderSuccess);
    setCart([]);

    setCheckoutForm({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      country: "ME",
      otherCountry: "",
      city: "",
      address: "",
      note: ""
    });

    if (checkoutAutoCloseTimeoutRef.current) {
      clearTimeout(checkoutAutoCloseTimeoutRef.current);
    }

    checkoutAutoCloseTimeoutRef.current = setTimeout(() => {
      setCheckoutOpen(false);
      checkoutAutoCloseTimeoutRef.current = null;
    }, 1800);
  } catch (error) {
    alert(tr.orderError);
  } finally {
    releaseSubmissionLock(checkoutSubmissionInFlightRef);
    setIsSubmittingOrder(false);
  }
};

const handleHeroSlideAction = (slide) => {
  if (!slide?.actionPrimary) return;

  /* =========================================
     SHOP
  ========================================= */

  if (slide.actionPrimary === "shop") {
    setSearchTerm("");
    setCategory("All");
    setSeason("All");
    setScentMood("All");
    setSortBy("featured");
    setCurrentPage(1);
    setHeroCollectionFilter([]);
    setHeroCollectionTitle("");
    setView("shop");
    return;
  }

  /* =========================================
     COLLECTION
  ========================================= */

  if (
    slide.actionPrimary === "collection" &&
    slide.actionCollection?.length
  ) {
    setSearchTerm("");
    setCategory("All");
    setSeason("All");
    setScentMood("All");
    setSortBy("featured");
    setCurrentPage(1);
    setHeroCollectionFilter(slide.actionCollection);
    setHeroCollectionTitle(slide.collectionTitle || "");
    setView("shop");
    return;
  }

  /* =========================================
     MANIFESTO
  ========================================= */

  if (
    slide.actionPrimary === "manifesto" &&
    slide.manifestoType
  ) {
    setActiveManifesto(slide.manifestoType);
    setManifestoOpen(true);
    return;
  }

  /* =========================================
     PRODUCT
  ========================================= */

  if (
    slide.actionPrimary === "product" &&
    slide.actionProductSlug
  ) {
    const product = products.find(
      (item) => item.slug === slide.actionProductSlug
    );

    if (!product) {
      console.warn(
        `Hero product not found: ${slide.actionProductSlug}`
      );
      return;
    }

    const preferredSize = slide.preferredSize || "10ml";

    if (window.matchMedia("(min-width: 769px)").matches) {
      window.dispatchEvent(
        new CustomEvent("playnice:desktop-quick-view", {
          detail: {
            productId: product.id,
            source: "hero",
            preferredSize,
            analyticsListContext: {
              listId: "home-hero",
              listName: "Home Hero",
            },
          },
        })
      );

      return;
    }

    openProductModal(product, {
      preferredSize,
      userPickedSize: true,
      changeView: false,
    });
  }
};

  const handleHeroTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0].clientX;
  };

  const handleHeroTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].clientX;

    const distance = touchStartX.current - touchEndX.current;
    const swipeThreshold = 50;

    if (Math.abs(distance) < swipeThreshold) return;

    if (distance > 0) {
      nextHeroSlide();
    } else {
      prevHeroSlide();
    }
  };

const goToPage = (pageNumber) => {
  const safePageNumber = Math.min(Math.max(pageNumber, 1), totalPages);

  if (safePageNumber === currentPage) return;

  document.activeElement?.blur();

  setCurrentPage(safePageNumber);
  setShouldScrollToGrid(true);
};

const nextPage = () => {
  goToPage(currentPage + 1);
};

const prevPage = () => {
  goToPage(currentPage - 1);
};

const renderPagination = (position = "bottom") => {
  if (totalPages <= 1) return null;

  return (
    <div className={`pagination-wrap pagination-wrap-${position}`}>
      <button
        type="button"
        className="pagination-nav"
        onClick={prevPage}
        disabled={currentPage === 1}
      >
        {lang === "sr" ? "Nazad" : "Prev"}
      </button>

      <div className="pagination-numbers">
        {Array.from({ length: totalPages }, (_, index) => {
          const pageNumber = index + 1;

          return (
            <button
              key={pageNumber}
              type="button"
              className={`pagination-number ${
                currentPage === pageNumber ? "active" : ""
              }`}
              onClick={() => goToPage(pageNumber)}
              aria-label={
                lang === "sr"
                  ? `Idi na stranicu ${pageNumber}`
                  : `Go to page ${pageNumber}`
              }
              aria-current={currentPage === pageNumber ? "page" : undefined}
            >
              {pageNumber}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="pagination-nav"
        onClick={nextPage}
        disabled={currentPage === totalPages}
      >
        {lang === "sr" ? "Dalje" : "Next"}
      </button>
    </div>
  );
};

const isMobileProductModal = () =>
  window.matchMedia("(max-width: 640px)").matches;

const openProductModal = (product, options = {}) => {
  if (!product) return;

  const {
    updateUrl = true,
    preferredSize = "",
    userPickedSize = false,
    changeView = true,
    originSurface = "",
    analyticsListContext = null,
  } = options;

  const isMobileModal = isMobileProductModal();

  productOriginSurfaceRef.current = originSurface || "";

  productAttributionRef.current = {
    productId: product.id,
    origin:
      originSurface ||
      analyticsListContext?.listId ||
      "direct",
    listId:
      analyticsListContext?.listId || "",
    listName:
      analyticsListContext?.listName || "",
    listIndex:
      analyticsListContext?.index ?? null,
    openedAt: Date.now(),
  };

  const initialSize =
    preferredSize && product.sizes?.[preferredSize]
      ? preferredSize
      : Object.keys(product.sizes || {})[0] || "";

  const initialPrice =
    getProductPurchaseSelection(
      product,
      initialSize
    ).finalPrice;

  if (changeView || isMobileModal) {
    setView("shop");
  }

  setSelectedProduct(product);
  setSelectedSize(initialSize);
  setHasUserPickedSize(userPickedSize);

  trackEvent("view_item", {
    currency: "EUR",
    value: initialPrice,
    ...(analyticsListContext?.listId
      ? {
          item_list_id:
            analyticsListContext.listId,
          item_list_name:
            analyticsListContext.listName,
        }
      : {}),
    items: [
      {
        ...buildEcommerceItem(product, {
          item_variant: initialSize,
          price: initialPrice,
          quantity: 1,
        }),
        ...(analyticsListContext?.listId
          ? {
              item_list_id:
                analyticsListContext.listId,
              item_list_name:
                analyticsListContext.listName,
              index:
                analyticsListContext.index,
            }
          : {}),
      }
    ]
  });

  trackMeta("ViewContent", {
    ...buildMetaCatalogParams([{ id: product.id, quantity: 1 }]),
    content_name: product.name,
    content_category: product.category,
    value: initialPrice,
    currency: "EUR"
  });


  if (updateUrl) {
    const productUrl = getProductUrl(product);
    const hasRouteChanged = window.location.pathname !== productUrl;

    if (hasRouteChanged) {
      window.history.pushState(
        {
          playniceProductModal: true,
          productSlug: getProductSlug(product),
          productOriginView: changeView ? "shop" : view,
          productOriginSurface: originSurface || null
        },
        "",
        productUrl
      );

      trackPageView(productUrl);
      trackMeta("PageView");
    }
  }
};

const getDiscoveryAnalyticsParams = (
  discovery,
  source = "manual"
) =>
  getDiscoveryAnalyticsParamsPure(discovery, {
    lang,
    source,
  });

    const handleDiscoverySearch = async (
      queryOverride = discoveryQuery,
      source = "manual"
    ) => {
  const rawQuery = String(queryOverride || "").trim();

  if (!rawQuery) {
    setDiscoveryResults([]);
    setDiscoveryFeedback("");
    setDiscoveryPage(1);
    return;
  }

      const [
        { resolveFragranceKnowledgeQuery },
        {
          buildDiscoveryConversationContext,
          resolveDiscoveryFollowUp,
        },
      ] = await Promise.all([
        import("./lib/fragranceKnowledgeRouter"),
        import("./lib/conversationContinuity"),
      ]);

      const continuity =
        resolveDiscoveryFollowUp({
          query: rawQuery,
          context:
            discoveryConversationRef.current,
          products,
          lang,
        });

      const nextQuery =
        continuity.resolvedQuery;

      // Knowledge is an opt-in side route: only verified entities are
      // intercepted. Every other query falls through to the existing
      // Discovery Engine unchanged.
      const knowledge =
        resolveFragranceKnowledgeQuery(
          nextQuery,
          lang,
          { products }
        );

      if (knowledge.handled) {
        discoverySearchContextRef.current = null;

        trackEvent("discovery_knowledge_answer", {
          lang,
          search_source: source,
          knowledge_type: knowledge.type,
          knowledge_confidence:
            knowledge.confidence,
          entity_id:
            knowledge.entity?.id || "",
        });

        discoveryConversationRef.current =
          buildDiscoveryConversationContext({
            rawQuery,
            effectiveQuery: nextQuery,
            knowledge,
          });

        if (continuity.usedContext) {
          trackEvent(
            "discovery_continuity_followup",
            {
              lang,
              search_source: source,
              continuity_kind:
                continuity.kind,
              product_count:
                continuity
                  .sourceProductSlugs
                  .length,
            }
          );
        }

        setDiscoveryQuery(rawQuery);
        setDiscoveryResults([]);
        setDiscoveryFeedback(
          knowledge.answer || ""
        );
        setDiscoveryPage(1);
        return;
      }

      const [
        { discoverFragrances },
        { discoveryProfiles },
      ] = await Promise.all([
        import("./lib/discoveryEngine"),
        import("./data/products/discoveryProfiles"),
      ]);

  const discovery = discoverFragrances({
    query: nextQuery,
    products,
    productCopy: productCopyBySlug,
    productWearContext: productWearContextBySlug,
    discoveryProfiles,
    lang,
    limit: products.length,
  });

  const analyticsParams = getDiscoveryAnalyticsParams(
    discovery,
    source
  );

  discoverySearchContextRef.current = {
    ...analyticsParams,
    searchedAt: Date.now(),
  };

  discoveryConversationRef.current =
    buildDiscoveryConversationContext({
      rawQuery,
      effectiveQuery: nextQuery,
      discovery,
    });

  if (continuity.usedContext) {
    trackEvent(
      "discovery_continuity_followup",
      {
        lang,
        search_source: source,
        continuity_kind:
          continuity.kind,
        product_count:
          continuity
            .sourceProductSlugs
            .length,
      }
    );
  }

  trackEvent("discovery_search", analyticsParams);

  if (!discovery.results?.length) {
    trackEvent("discovery_no_results", analyticsParams);
  }

  setDiscoveryQuery(rawQuery);
  setDiscoveryResults(discovery.results);
  setDiscoveryFeedback(discovery.feedback || "");
  setDiscoveryPage(1);
};

discoverySearchHandlerRef.current = handleDiscoverySearch;

const handleFindSimilarWithFI = async (product) => {
  if (!product) return;

  const referenceQuery =
    getDiscoveryReferenceQuery(product, lang);

  trackEvent("discovery_open_from_product", {
    lang,
    product_id: String(product.id),
    product_slug: product.slug || "",
    product_name: product.name,
  });

  discoveryOriginSurfaceRef.current = "product-page";
  setDiscoveryQuery(referenceQuery);
  setDiscoveryOpen(true);

  await handleDiscoverySearch(referenceQuery, "product-page");
};

const handleProductCardOpen = (
  product,
  analyticsListContext = null
) => {
  openProductModal(product, {
    analyticsListContext,
  });

  if (!isJustInProduct(product) || !newProductsSignature) return;

  try {
    localStorage.setItem(
      SHOP_NEW_PRODUCTS_SEEN_KEY,
      newProductsSignature
    );
  } catch {}

  setHasNewShopProducts(false);
};

useEffect(() => {
  const path = window.location.pathname;

  if (!path.startsWith("/product/")) return;

  const slugFromUrl = decodeURIComponent(
    path.replace("/product/", "").replace(/\/$/, "")
  );

  const matchedProduct = products.find(
    (product) => getProductSlug(product) === slugFromUrl
  );

  if (!matchedProduct) {
    setView("shop");
    window.history.replaceState({}, "", "/shop");
    return;
  }

  openProductModal(matchedProduct, {
    updateUrl: false,
    originSurface: window.history.state?.productOriginSurface || "",
  });
}, []);

useEffect(() => {
  const path = window.location.pathname;

  if (!path.startsWith("/journal/")) return;

  const matchedArticle = getJournalArticleFromCurrentUrl();

  if (matchedArticle) return;

  setJournalPageArticle(null);
  setView("journal");
  window.history.replaceState({}, "", "/journal");
}, []);

useEffect(() => {
  const handleGlobalEscape = (event) => {
    if (event.key !== "Escape") return;

    if (noteMapOpen) {
      setNoteMapOpen(false);
      return;
    }

    if (discoveryBuilderOpen) {
      setDiscoveryBuilderOpen(false);
      return;
    }

    if (catalogPreview) {
      closeCatalogPreview();
      return;
    }

    if (checkoutOpen) {
      if (isSubmittingOrder) return;

      setCheckoutOpen(false);
      return;
    }

    if (cartOpen) {
      setCartOpen(false);
      return;
    }

    if (manifestoOpen) {
      setManifestoOpen(false);
      setActiveManifesto(null);
      return;
    }

    if (faqOpen) {
      setFaqOpen(false);
      setOpenFaqIndex(null);
      return;
    }

    if (howItWorksOpen) {
      setHowItWorksOpen(false);
      return;
    }

    if (storyOpen) {
      setStoryOpen(false);
      return;
    }

    if (privateSelectionOpen) {
      setPrivateSelectionOpen(false);
      return;
    }

    if (discoveryOpen) {
      closeDiscovery();
    }
  };

  window.addEventListener("keydown", handleGlobalEscape);

  return () => {
    window.removeEventListener("keydown", handleGlobalEscape);
  };
}, [
  noteMapOpen,
  selectedProduct,
  discoveryBuilderOpen,
  catalogPreview,
  checkoutOpen,
  cartOpen,
  manifestoOpen,
  faqOpen,
  howItWorksOpen,
  storyOpen,
  privateSelectionOpen,
  discoveryOpen,
  isSubmittingOrder,
  closeDiscovery
]);

const openImpactProductModal = (product) => {
  openProductModal(product);
};

  const getCategoryLabel = (categoryKey) => {
    if (categoryKey === "All") return tr.all;
    return categoryLabels[categoryKey]?.[lang] || categoryKey;
  };

  const removeFromPrivateSelection = (productId) => {
    toggleWishlist(productId);
  };

/* =========================================
   shouldScrollToGrid
========================================= */

useEffect(() => {
  if (!shouldScrollToGrid) return;

  const timer = setTimeout(() => {
    if (!productGridRef.current) return;

    const y =
      productGridRef.current.getBoundingClientRect().top +
      window.scrollY -
      160;

    window.scrollTo({
      top: y,
      behavior: "smooth"
    });

    setShouldScrollToGrid(false);
  }, 30);

  return () => clearTimeout(timer);
}, [currentPage, shouldScrollToGrid]);

/* =========================================
   SEO title/meta useEffect
========================================= */
  useEffect(() => {
  // One owner for robots across SPA navigation, including server noindex entrypoints.
  let robots = document.head.querySelector('meta[name="robots"]');
  if (!robots) {
    robots = document.createElement("meta");
    robots.name = "robots";
    document.head.appendChild(robots);
  }
  robots.content = view === "global-voices" && (readArtRoute() || !gvIndexingEnabled || gvLoadState !== "ready" || (creatorSlug && !gvProfiles.some(c => c.id === creatorSlug))) ? "noindex, follow" : "index, follow";
  if (view === "journal" && !selectedProduct) {
    return;
  }
  if (view === "global-voices" && readArtRoute()) return;

  const {
    title: seoTitle,
    description: seoDescription,
    canonicalUrl: seoUrl,
    imageUrl: seoImage,
    ogType,
    twitterCard,
  } = getAppSeoMetadata({
    view,
    creator: view === "global-voices" ? gvProfiles.find(c => c.id === creatorSlug) : null,
    selectedProduct,
    lang,
    siteBaseUrl: SITE_BASE_URL,
    getProductSeoTitle,
    getProductMetaDescription,
    getSeoProductUrl,
    getSeoProductImage,
  });

  document.title = seoTitle;

  const setMeta = (selector, attribute, value) => {
    let element = document.head.querySelector(selector);

    if (!element) {
      if (selector.startsWith("link")) {
        element = document.createElement("link");
        element.setAttribute("rel", "canonical");
      } else {
        element = document.createElement("meta");

        const nameMatch = selector.match(/name="([^"]+)"/);
        const propertyMatch = selector.match(/property="([^"]+)"/);

        if (nameMatch?.[1]) {
          element.setAttribute("name", nameMatch[1]);
        }

        if (propertyMatch?.[1]) {
          element.setAttribute("property", propertyMatch[1]);
        }
      }

      document.head.appendChild(element);
    }

    element.setAttribute(attribute, value);
  };

  setMeta('meta[name="description"]', "content", seoDescription);
  setMeta('link[rel="canonical"]', "href", seoUrl);

  setMeta('meta[property="og:title"]', "content", seoTitle);
  setMeta('meta[property="og:description"]', "content", seoDescription);
  setMeta('meta[property="og:url"]', "content", seoUrl);
  setMeta('meta[property="og:image"]', "content", seoImage);
  setMeta('meta[property="og:type"]', "content", ogType);

  setMeta('meta[name="twitter:title"]', "content", seoTitle);
  setMeta('meta[name="twitter:description"]', "content", seoDescription);
  setMeta('meta[name="twitter:image"]', "content", seoImage);
  setMeta('meta[name="twitter:card"]', "content", twitterCard);
}, [view, selectedProduct, lang, creatorSlug, gvProfiles, gvIndexingEnabled, gvLoadState]);

/* =========================================
   HERO_MANIFESTOS
========================================= */

const HERO_MANIFESTOS =
  getHeroManifestos(lang);

/* =========================================
   SEO existingSchema useEffect
========================================= */
useEffect(() => {
  const existingSchema = document.getElementById("playnice-product-schema");

  if (existingSchema) {
    existingSchema.remove();
  }

  if (!selectedProduct) return;

  const schema = getProductStructuredData(selectedProduct, lang);

  if (!schema) return;

  const script = document.createElement("script");
  script.id = "playnice-product-schema";
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(schema);

  document.head.appendChild(script);

  return () => {
    const currentSchema = document.getElementById("playnice-product-schema");

    if (currentSchema) {
      currentSchema.remove();
    }
  };
}, [selectedProduct, lang]);

/* =========================================
   JOURNAL SEO
========================================= */

useEffect(() => {
  if (view !== "journal" || selectedProduct) {
    return undefined;
  }

  const article = journalPageArticle || null;

  const title = getJournalSeoTitle(article, lang);
  const description = getJournalSeoDescription(article, lang);
  const canonicalUrl = getJournalSeoUrl(article);
  const imageUrl = getJournalSeoImage(article);

  const previousTitle = document.title;

  document.title = title;

  const upsertMeta = (selector, attributes) => {
    let element = document.head.querySelector(selector);

    const created = !element;

    if (!element) {
      element = document.createElement("meta");
      document.head.appendChild(element);
    }

    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });

    return {
      element,
      created
    };
  };

  const managedElements = [];

  managedElements.push(
    upsertMeta('meta[name="description"]', {
      name: "description",
      content: description
    })
  );

  managedElements.push(
    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: title
    })
  );

  managedElements.push(
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: description
    })
  );

  managedElements.push(
    upsertMeta('meta[property="og:image"]', {
      property: "og:image",
      content: imageUrl
    })
  );

  managedElements.push(
    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonicalUrl
    })
  );

  managedElements.push(
    upsertMeta('meta[property="og:type"]', {
      property: "og:type",
      content: article ? "article" : "website"
    })
  );

  managedElements.push(
    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image"
    })
  );

  managedElements.push(
    upsertMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: title
    })
  );

  managedElements.push(
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: description
    })
  );

  managedElements.push(
    upsertMeta('meta[name="twitter:image"]', {
      name: "twitter:image",
      content: imageUrl
    })
  );

  let canonical = document.head.querySelector(
    'link[rel="canonical"]'
  );

  const canonicalCreated = !canonical;

  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }

  const previousCanonical =
    canonical.getAttribute("href") || "";

  canonical.setAttribute("href", canonicalUrl);

  const existingSchema = document.getElementById(
    "playnice-journal-schema"
  );

  if (existingSchema) {
    existingSchema.remove();
  }

  if (article) {
    const structuredData =
      getJournalStructuredData(article, lang);

    if (structuredData) {
      const script = document.createElement("script");

      script.id = "playnice-journal-schema";
      script.type = "application/ld+json";
      script.textContent =
        JSON.stringify(structuredData);

      document.head.appendChild(script);
    }
  }

  return () => {
    document.title = previousTitle;

    const schema = document.getElementById(
      "playnice-journal-schema"
    );

    schema?.remove();

    managedElements.forEach(({ element, created }) => {
      if (created) {
        element.remove();
      }
    });

    if (canonicalCreated) {
      canonical.remove();
    } else {
      canonical.setAttribute(
        "href",
        previousCanonical
      );
    }
  };
}, [view, journalPageArticle, lang, selectedProduct]);

/* =========================================
   SCENT REQUESTS USEEFFECT
========================================= */

useEffect(() => {
  try {
    localStorage.setItem(
      "playnice_scent_requests",
      JSON.stringify(communityRequests)
    );
  } catch (error) {
    console.error("Scent requests storage failed:", error);
  }
}, [communityRequests]);

/* =========================================
   SCENT REQUESTS COUNTER USEEFFECT
========================================= */

useEffect(() => {
  let isMounted = true;

  const loadScentRequests = async () => {
    try {
      const data = await loadScentRequestTotals();

      if (!isMounted) return;

      if (data.status === "ok") {
        const liveRequests = Array.isArray(data.requests) ? data.requests : [];
        const liveExistingRequests = Array.isArray(data.existingRequests)
          ? data.existingRequests
          : [];

        if (liveRequests.length > 0) {
          setCommunityRequests(liveRequests);
        }

        const mergedExistingRequests = mergeExistingCollectionRequests(
          liveRequests,
          liveExistingRequests
        );

        if (mergedExistingRequests.length > 0) {
          setExistingCollectionRequests(mergedExistingRequests);

          try {
            localStorage.setItem(
              "playnice_existing_collection_requests_v1",
              JSON.stringify(mergedExistingRequests)
            );
          } catch {}
        }
      }
    } catch (error) {
      console.error("Failed to load scent requests:", error);

      try {
        const cachedExistingRequests = JSON.parse(
          localStorage.getItem("playnice_existing_collection_requests_v1") || "[]"
        );

        setExistingCollectionRequests(
          Array.isArray(cachedExistingRequests) && cachedExistingRequests.length > 0
            ? cachedExistingRequests
            : Object.entries(EXISTING_COLLECTION_LOCKED_VOTES).map(([name, votes]) => ({
                name,
                votes,
                lockedVotes: votes,
              }))
        );
      } catch {
        setExistingCollectionRequests(
          Object.entries(EXISTING_COLLECTION_LOCKED_VOTES).map(([name, votes]) => ({
            name,
            votes,
            lockedVotes: votes,
          }))
        );
      }
    }
  };

  loadScentRequests();

  return () => {
    isMounted = false;
  };
}, []);

/* =========================================
   VIBE TRACKER I RESOLVER
========================================= */

useEffect(() => {
  if (!selectedProduct) return;

  const moods =
    selectedProduct.moods ||
    selectedProduct.scentMoods ||
    [];

  setSmartCtaStats((prev) =>
    incrementSmartCtaStats(prev, moods)
  );
}, [selectedProduct]);

useEffect(() => {
  const nextVibe = resolveSmartCtaVibe({
    stats: smartCtaStats,
    cartCount,
    wishlistCount: wishlist.length,
  });

  if (nextVibe) {
    setSmartCtaVibe(nextVibe);
  }
}, [smartCtaStats, cartCount, wishlist.length]);

const productListViewRef = useRef(
  new Set()
);

const trackProductSelection = ({
  product,
  index,
  listId,
  listName,
  variant = "",
}) => {
  if (!product) return;

  trackEvent(
    "select_item",
    buildProductSelectionEvent({
      product,
      index,
      listId,
      listName,
      price: getMinPrice(product),
      variant,
    })
  );
};

const trackProductListView = ({
  products: listProducts,
  listId,
  listName,
  signature,
}) => {
  if (
    !listProducts?.length ||
    !listId ||
    !signature
  ) {
    return;
  }

  const key =
    `${listId}:${signature}`;

  if (
    productListViewRef.current.has(key)
  ) {
    return;
  }

  productListViewRef.current.add(key);

  trackEvent(
    "view_item_list",
    buildProductListEvent({
      products: listProducts,
      listId,
      listName,
      getPrice: getMinPrice,
    })
  );
};

/* =========================================
   INNER COMPONENTS
========================================= */
const ProductCard = ({
  product,
  wishlist,
  toggleWishlist,
  sprayingWishlistId,
  changeViewOnOpen = true,
  mobileProfileLabel = "",
  analyticsListId = "",
  analyticsListName = "",
  analyticsIndex = null,
  responsiveShopImage = false,
}) => {
  const copy = getProductCopy(product, lang);
  const minPrice = getMinPrice(product);
  const isWishlisted = wishlist.includes(product.id);
  const isSpraying = sprayingWishlistId === product.id;

  const getBadgeVariant = (miniTag = "") => {
    const tag = miniTag.toLowerCase();

    if (
      tag.includes("bestseller") ||
      tag.includes("top") ||
      tag.includes("🔥")
    ) {
      return "badge-hot";
    }

    if (
      tag.includes("fresh") ||
      tag.includes("summer") ||
      tag.includes("blue") ||
      tag.includes("❄️")
    ) {
      return "badge-fresh";
    }

    if (
      tag.includes("sweet") ||
      tag.includes("date") ||
      tag.includes("gourmand") ||
      tag.includes("🍯")
    ) {
      return "badge-sweet";
    }

    if (
      tag.includes("luxury") ||
      tag.includes("signature") ||
      tag.includes("exclusive") ||
      tag.includes("💎")
    ) {
      return "badge-luxury";
    }

    return "badge-default";
  };

  const getWearContext = (product, lang) => {
  return productWearContextBySlug[product.slug]?.[lang] || "";
};

  const tr = translations[lang];

const getSizeWearHint = (size) => {
  if (size === "2ml") return tr.wearHint_2ml;
  if (size === "5ml") return tr.wearHint_5ml;
  if (size === "10ml") return tr.wearHint_10ml;
  if (size === "20ml") return tr.wearHint_20ml;
  return "";
};

const displayedCardName = product.cardName || product.name;

const titleLengthClass =
  displayedCardName.length > 44
    ? "is-very-long-title"
    : displayedCardName.length > 32
    ? "is-long-title"
    : "";

const analyticsListContext =
  analyticsListId
    ? {
        listId: analyticsListId,
        listName: analyticsListName,
        index: analyticsIndex,
      }
    : null;

const openFromProductCard = () => {
  if (analyticsListContext) {
    trackProductSelection({
      product,
      ...analyticsListContext,
    });
  }

  if (changeViewOnOpen) {
    handleProductCardOpen(
      product,
      analyticsListContext
    );
  } else {
    openProductModal(product, {
      changeView: false,
      analyticsListContext,
    });
  }
};

  return (
  <article className="product-card premium-product-card">
    <button
      type="button"
      className="product-card-media clickable-media"
      onMouseDown={(e) => e.preventDefault()}
      onClick={openFromProductCard}
      aria-label={product.name}
    >
      <img
        key={product.slug}
        {...(responsiveShopImage ? productCardImageSources(product) : {src:productDisplayImage(product)})}
        onError={(event)=>responsiveShopImage ? fallbackProductCardImage(event,product) : fallbackProductImage(event,product)}
        alt={product.name}
        className="product-card-image"
        loading="lazy"
      />

      {product.discount && (
  <span className="product-sale-badge">
    <span>SALE</span>
    <strong>-{product.discount.percent}%</strong>
  </span>
)}

      {isJustInProduct(product) && (
  <span className="product-new-badge">
    {tr.justIn}
  </span>
)}

      {product.milestoneBadge ? (
        <span
          className="productMilestoneMedal"
          aria-label={
            lang === "sr"
              ? `${product.milestoneBadge}. parfem u kolekciji`
              : `${product.milestoneBadge}th fragrance in the collection`
          }
          title={
            lang === "sr"
              ? `${product.milestoneBadge}. parfem u kolekciji`
              : `${product.milestoneBadge}th fragrance in the collection`
          }
        >
          <span>{product.milestoneBadge}</span>
        </span>
      ) : null}
    </button>

    <button
      type="button"
      className="product-card-quick-view"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();

        if (analyticsListContext) {
          trackProductSelection({
            product,
            ...analyticsListContext,
          });
        }

        window.dispatchEvent(
          new CustomEvent("playnice:desktop-quick-view", {
            detail: {
              productId: product.id,
              analyticsListContext,
            }
          })
        );
      }}
    >
      {lang === "sr" ? "Brzi pregled" : "Quick view"}
    </button>

     <button
  type="button"
  className={`wishlist-btn ${isWishlisted ? "active" : ""} ${
    isSpraying ? "is-spraying" : ""
  }`}
  onMouseDown={(e) => {
    e.preventDefault();
    e.stopPropagation();
  }}
  onPointerDown={(e) => {
    e.stopPropagation();
  }}
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  }}
  aria-label={
    isWishlisted
      ? lang === "sr"
        ? `Ukloni ${product.name} iz Private Selection`
        : `Remove ${product.name} from Private Selection`
      : lang === "sr"
      ? `Dodaj ${product.name} u Private Selection`
      : `Add ${product.name} to Private Selection`
  }
>
  <span className="heart-icon" aria-hidden="true">
    ♥
  </span>
</button>

  {copy.miniTag && (
  <span
    className={`product-floating-badge ${getBadgeVariant(copy.miniTag)}`}
  >
    {copy.miniTag}
  </span>
)}

  <div className="product-meta premium-product-meta">

    <div className="product-meta-top">
      <p
        className={`product-category ${
          mobileProfileLabel ? "has-mobile-private-profile" : ""
        }`}
      >
        <span className="product-category-default">
          {getCategoryLabel(product.category)}
        </span>
        {mobileProfileLabel && (
          <span className="product-category-mobile-profile">
            {mobileProfileLabel}
          </span>
        )}
      </p>
      <h3 className={`product-card-title ${titleLengthClass}`}>
        {displayedCardName}
      </h3>
    </div>

    <div className="product-meta-middle">
      <div className="product-card-copy-stack">
        <p className="product-card-copy premium-card-copy">{copy.card}</p>

        <p className="product-card-decant-note">
          {getWearContext(product, lang)}
        </p>
      </div>
    </div>

    <div className="product-meta-bottom">
      <div className="product-price-block">
        <div className="product-price-row">
          <span className="product-price-from premium-product-price">
            <span className="price-prefix">{tr.tryFrom}</span>
            <span className="price-value">€{minPrice}</span>
          </span>
        </div>
      </div>

      <div className="product-preview-line premium-preview-line single-line-preview">
  <button
    type="button"
    className="product-card-cta"
    onClick={openFromProductCard}
  >
    {tr.productCardCta}
  </button>
      </div>
    </div>
  </div>

  <div className="size-buttons" onClick={(e) => e.stopPropagation()}>
  {Object.entries(product.sizes).map(([size, price]) => {
    const feedbackKey = `${product.id}-${size}`;
    const isJustAdded = inlineAddedKey === feedbackKey;
    const isRecommendedSize = product.discount
    ? size === product.discount.size
    : size === "5ml";
    const wearHint = getSizeWearHint(size);

    const {
      discount,
      finalPrice,
      productForCart,
    } = getProductPurchaseSelection(
      product,
      size
    );

    return (
      <button
        key={size}
        type="button"
        className={`size-chip ${isRecommendedSize ? "is-recommended" : ""} ${
          discount ? "has-discount" : ""
        }`}
        disabled={!canAddDecant(productForCart, size)}
        title={!canAddDecant(productForCart, size) ? (lang === "sr" ? "Dostignuta je maksimalna količina za ovaj parfem." : "Maximum quantity reached for this fragrance.") : undefined}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.blur();

          if (addToCart(productForCart, size, null, null, {
            showToast: false,
            showMiniPreview: true,
          })) triggerInlineAddedFeedback(product.id, size);
        }}
      >
        <span className="size-chip-main-wrap">
          <span className="size-chip-main-row">
            <span className="size-chip-main">{size}</span>

          {discount ? (
            <span className="size-chip-discount-best">
             {tr.sizeBestChoice} -{discount.percent}%
            </span>
          ) : (
          isRecommendedSize && (
            <span className="size-chip-recommended">
              {tr.sizeBestChoice}
            </span>
            )
          )}

            {product.slug === "thomas-kosmala-no-4-apres-lamour" && size === "10ml" && (
              <span className="size-chip-recommended">
                {lang === "sr" ? "+ UZORAK" : "+ FREE SAMPLE"}
              </span>
            )}
          </span>

          {wearHint && (
            <span className="size-chip-wear-hint">{wearHint}</span>
          )}
        </span>

        <span className={`size-chip-price ${discount ? "has-discount" : ""}`}>
          {discount ? (
            <>
              <span className="size-chip-old-price">{formatPrice(price)}</span>
              <span className="size-chip-new-price">
                {formatPrice(finalPrice)}
              </span>
            </>
          ) : (
            formatPrice(price)
          )}
        </span>

        <span
          className={`size-chip-flash ${isJustAdded ? "show" : ""}`}
          aria-hidden="true"
        >
          {tr.justAdded}
        </span>
      </button>
    );
  })}
</div>
</article>
  );
};

/* =========================================
     DeliveryReturns MINI
========================================= */
const DeliveryReturnsMini = ({ surface = "footer" }) => {
  const isSr = lang === "sr";

  const labels = {
    title: isSr ? "Dostava i povrat" : "Delivery & Returns",
    delivery: isSr ? "Dostava širom CG" : "Delivery across Montenegro",
    shipping: isSr ? "Dostava €4" : "Shipping €4",
    free: isSr ? `Besplatno preko €${FREE_SHIPPING_THRESHOLD}` : `Free over €${FREE_SHIPPING_THRESHOLD}`,
    cod: isSr ? "Plaćanje pouzećem" : "Cash on delivery",
    returnNote: isSr
      ? "Otvoreni dekanti se ne vraćaju iz higijenskih razloga. Povrat je moguć za neotvoreno, nekorišćeno i neoštećeno pakovanje, ili u slučaju greške/oštećenja pri dostavi."
      : "Opened decants cannot be returned for hygiene reasons. Returns are possible for unopened, unused and undamaged items, or in case of delivery error/damage."
  };

  if (surface === "footer") {
    return (
      <section
        className="policy-strip policy-strip--footer"
        aria-label={labels.title}
      >
        <div className="policy-title-row">
          <span className="policy-dot">✓</span>
          <strong>{labels.title}</strong>
        </div>

        <div className="policy-detail-row">
          <span>{labels.delivery}</span>
          <span>{labels.shipping}</span>
          <span>{labels.free}</span>
          <span>{labels.cod}</span>
        </div>

        <p>{labels.returnNote}</p>
      </section>
    );
  }

  return (
    <section
      className={`policy-compact policy-compact--${surface}`}
      aria-label={labels.title}
    >
      <div className="policy-title-row">
        <span className="policy-dot">✓</span>
        <strong>{labels.title}</strong>
      </div>

      <div className="policy-detail-row">
        <span>{labels.delivery}</span>
        <span>{labels.shipping}</span>
        <span>{labels.free}</span>
        <span>{labels.cod}</span>
      </div>

      <p>{labels.returnNote}</p>
    </section>
  );
};

  /* =========================================
     RENDER
  ========================================= */
  return (
  <div
    className={`app-shell ${
      view === "home"
        ? "app-shell--home"
        : view === "exhibition"
        ? "app-shell--exhibition"
        : view === "journal"
        ? "app-shell--journal"
        : view === "global-voices"
        ? "app-shell--global-voices"
        : ""
    }`}
  >

  {view !== "global-voices" && shouldShowSideRails && (
  <aside
    className="side-ad-rails"
    aria-label={
      lang === "sr"
        ? "PlayNice istaknuti partneri"
        : "PlayNice featured partners"
    }
  >
    {sideRailAds
      .filter((ad) => ad.enabled)
      .map((ad) => {
        const railClassName = [
          "side-ad-rail",
          `side-ad-rail-${ad.side}`,
          ad.isSponsored ? "side-ad-rail-sponsored" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const railContent = (
          <>
            <span className="side-ad-label">{ad.label}</span>

            {ad.logoSrc ? (
  <span className="side-ad-logo-wrap">
    <img
      src={ad.logoSrc}
      alt={ad.logoAlt || ad.label}
      className="side-ad-logo"
      loading="lazy"
    />
  </span>
) : (
  <span className="side-ad-icon" aria-hidden="true">
    {ad.icon}
  </span>
)}

            <span className="side-ad-title">
              {ad.title.split("\n").map((line, index) => (
                <span key={`${ad.id}-${index}`}>{line}</span>
              ))}
            </span>

            <span className="side-ad-copy">{ad.text}</span>

            <span className="side-ad-cta">
              {ad.cta}
              <span aria-hidden="true">→</span>
            </span>
          </>
        );

        if (ad.href) {
          return (
            <a
              key={ad.id}
              className={railClassName}
              href={ad.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
              aria-label={`${ad.label}: ${ad.title.replace("\n", " ")}`}
              onClick={() =>
               handleSponsoredAdClick(ad, "desktop_left_side_rail")
              }
            >
              {railContent}
            </a>
          );
        }

        return (
          <button
            key={ad.id}
            type="button"
            className={railClassName}
            onClick={() => handleSideRailAction(ad)}
          >
            {railContent}
          </button>
        );
      })}
  </aside>
)}

<div
  className={`header-system ${
    headerVariant === "next" ? "header-next-system" : ""
  }`}
>
  {headerVariant === "next" ? (
    <HeaderNext
      lang={lang}
      view={view}
      hasNewShopProducts={hasNewShopProducts}
      hasNewJournalArticle={hasNewJournalArticle}
      cartCount={cartCount}
      wishlistCount={wishlist.length}
      onHome={goHome}
      onShop={goToShop}
      onJournal={handleJournalOpen}
      onCommunity={() => goToHomeSection(".community-requests-section")}
      onExhibition={() => switchView("exhibition")}
      onGlobalVoices={gvNavigationEnabled ? () => switchView("global-voices") : undefined}
      discoverModalActive={howItWorksOpen || storyOpen}
      onCart={toggleCartOverlay}
      onWishlist={() => setPrivateSelectionOpen(true)}
      onLanguage={() => setLang(lang === "sr" ? "en" : "sr")}
      onHowItWorks={() => setHowItWorksOpen(true)}
      onDiscoverySets={() => goToHomeSection(".discovery-showcase", "center")}
      onWhyPlayNice={() => setStoryOpen(true)}
      onScentRequest={() => goToHomeSection(".scent-request-panel", "center")}
    />
  ) : (
  <header className="topbar topbar-enterprise">
    <span className="topbar-connector" aria-hidden="true" />

    <button
      className="brand enterprise-brand"
      type="button"
      onClick={goHome}
      aria-label="PlayNice home"
    >
      <span className="brand-copy">
        <strong className="brand-full">PlayNice</strong>
        <strong className="brand-short" aria-hidden="true">
          PN
        </strong>
        <small>Remember. PlayNice.</small>
      </span>
    </button>

    <nav
  className={`nav-links enterprise-main-nav ${
    view === "shop" ? "is-shop" : "is-home"
  } ${hasNewShopProducts ? "has-new-shop-signal" : ""}`}
  aria-label="Primary navigation"
    >
      {hasNewShopProducts && (
  <span className="shop-orb-ripples" aria-hidden="true">
    <span></span>
    <span></span>
  </span>
      )}
      <button
        className={`nav-link nav-link-home ${
        view === "home" ? "active" : ""
      }`}
        type="button"
        onClick={goHome}
      >
        {tr.navHome}
      </button>

      <button
        className={`nav-link nav-link-shop nav-shop-link ${
          view === "shop" ? "active" : ""
        } ${hasNewShopProducts ? "has-new-shop" : ""}`}
        type="button"
        onClick={goToShop}
        aria-label={
          hasNewShopProducts
            ? lang === "sr"
              ? "Shop, novi parfemi"
              : "Shop, new fragrances"
            : "Shop"
        }
      >
        <span className="nav-shop-link-text">{tr.navShop}</span>

        {hasNewShopProducts && <span className="shop-nav-new-badge">NEW</span>}
      </button>
    </nav>

    <div className="topbar-right enterprise-utility">
      <button
        className="cart-button cart-button--icon-only"
        type="button"
        onClick={toggleCartOverlay}
        aria-label={lang === "sr" ? "Korpa" : "Cart"}
        title={lang === "sr" ? "Korpa" : "Cart"}
      >
        <span className="cart-icon" aria-hidden="true">
          🛒
        </span>
        {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
      </button>

      <button
        className={`header-private-selection-btn ${
          wishlist.length > 0 ? "has-items" : ""
        }`}
        onClick={() => setPrivateSelectionOpen(true)}
        type="button"
        aria-label="Private Selection"
        title="Private Selection"
      >
        <span className="ps-heart" aria-hidden="true">
          {wishlist.length > 0 ? "♥" : "♡"}
        </span>

        {wishlist.length > 0 && <span className="ps-count">{wishlist.length}</span>}
      </button>

      <div className="language-compact">
  <button
    className="language-current"
    type="button"
    aria-label={lang === "sr" ? "Promeni jezik" : "Change language"}
    onClick={() => {
      setLang(lang === "sr" ? "en" : "sr");
    }}
  >
    <span key={lang}>{lang.toUpperCase()}</span>
  </button>
</div>
    </div>
  </header>
  )}

  {view !== "exhibition" && view !== "global-voices" && (
    <div
      className={`announcement-bar announcement-bar-system ${
      cart.length === 0
        ? ""
        : subtotal >= FREE_SHIPPING_THRESHOLD
        ? "announcement-bar-success"
        : "announcement-bar-warning"
    }`}
  >
    <div className="announcement-bar-inner">
      <div className="announcement-marquee">
        <div className="announcement-track" ref={announcementTrackRef}>
          {[...announcementItems, ...announcementItems].map((item, index) => {
            const itemClassName = `announcement-text ${
              item.tone ? `announcement-${item.tone}` : ""
            }`;

            const iconClassName = `announcement-icon ${
              item.tone ? `announcement-${item.tone}` : ""
            }`;

            const key = `${item.id || item.text}-${index}`;

            return (
              <React.Fragment key={key}>
                {item.type === "logoLink" ? (
                  <a
                    className="announcement-logo-link announcement-logo-link-forever"
                    href={item.href}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    aria-label={item.logoAlt || item.text}
                    onClick={() =>
                      handleSponsoredAdClick(item, "announcement_bar")
                    }
                  >
                    <img
                      src={item.logoSrc}
                      alt={item.logoAlt || item.text}
                      className="announcement-logo-img"
                      loading="lazy"
                    />
                  </a>
                ) : item.action && item.action !== "none" && (item.action !== "openGlobalVoices" || gvNavigationEnabled) ? (
                  <button
                    type="button"
                    className={`${itemClassName} announcement-action`}
                    onClick={() => handleAnnouncementItemClick(item)}
                    aria-label={item.text}
                  >
                    {item.text}
                  </button>
                ) : (
                  <span className={itemClassName}>{item.text}</span>
                )}

                <span className={iconClassName}>{item.icon}</span>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="announcement-progress-shell">
        <div className="announcement-progress-bar">
          <div
            className="announcement-progress-fill"
            style={{
              width:
                cart.length === 0
                  ? "100%"
                  : `${Math.min(
                      100,
                      (subtotal / FREE_SHIPPING_THRESHOLD) * 100
                    )}%`
            }}
          />
        </div>
      </div>
    </div>
  </div>
  )}
</div>

{addedFeedback && <div className="added-feedback">{addedFeedback}</div>}

      <main>
        {isMobileProductPageActive && selectedProduct && (
          <MobileProductPage
            product={selectedProduct}
            lang={lang}
            freeShippingThreshold={FREE_SHIPPING_THRESHOLD}
            selectedSize={selectedSize}
            onSelectSize={(size) => {
              setSelectedSize(size);
              setHasUserPickedSize(true);
            }}
            canAddToCart={canAddDecant}
            isAtStockLimit={isAtStockLimit}
            onAddToCart={(product, size) => {
              const { productForCart } =
                getProductPurchaseSelection(
                  product,
                  size
                );

              return addToCart(productForCart, size, null, null, {
                showToast: false,
                showMiniPreview: true
              });
            }}
            onBuyNow={(product, size) => {
              const { productForCart } =
                getProductPurchaseSelection(
                  product,
                  size
                );

              const added = addToCart(productForCart, size, null, null, {
                showToast: false,
                showMiniPreview: false
              });
              if (!added) return;
              setMiniCartPreview(null);
              openCheckout();
            }}
            isWishlisted={wishlist.includes(selectedProduct.id)}
            onToggleWishlist={() => toggleWishlist(selectedProduct.id)}
            onOpenProduct={(product) =>
              openProductModal(product, { changeView: false })
            }
            onFindSimilar={handleFindSimilarWithFI}
            onBackToShop={() => {
              productOriginSurfaceRef.current = "";
              goToShop();
              requestAnimationFrame(() => {
                window.scrollTo({ top: 0, left: 0, behavior: "auto" });
              });
            }}
          />
        )}
        {!isMobileProductPageActive && view === "journal" && !journalPageArticle && (
          <React.Suspense fallback={null}>
            <JournalPage
              lang={lang}
              articles={journalArticles}
              onOpenArticle={handleJournalArticleOpen}
            />
          </React.Suspense>
        )}

        {!isMobileProductPageActive && view === "journal" && journalPageArticle && (
          <React.Suspense fallback={null}>
          <JournalArticlePage
            lang={lang}
            article={journalPageArticle}
            previousArticle={previousJournalArticle}
            nextArticle={nextJournalArticle}
            relatedProducts={journalPageRelatedProducts}
            onBackToJournal={handleJournalPageBack}
            onOpenArticle={handleJournalArticleOpen}
            onArticleLink={handleJournalLinkClick}
            feedback={activeJournalFeedback}
            voteSuccess={journalVoteSuccess}
            feedbackSuccess={journalFeedbackSuccess}

            onFeedbackVote={(vote) =>
              handleJournalFeedbackVote(journalPageArticle, vote)
            }

            onFeedbackNoteChange={(value) =>
              handleJournalFeedbackNoteChange(journalPageArticle, value)
            }

            onFeedbackSubmit={() =>
              handleJournalFeedbackSubmit(journalPageArticle)
            }
            onOpenProduct={(product) => {
              openProductModal(product, {
                changeView: false,
              });
            }}
          />
        </React.Suspense>
        )}

        {!isMobileProductPageActive && view === "global-voices" && (
          <React.Suspense fallback={null}><GlobalVoices allowIntro={gvNavigationEnabled} lang={lang} creatorSlug={creatorSlug} profiles={gvProfiles} loadState={gvLoadState} portraitsEnabled={gvPortraitsEnabled} onRetry={gvRetry} onNavigate={slug => switchView("global-voices", { creatorSlug: slug })} /></React.Suspense>
        )}

        {!isMobileProductPageActive && view === "exhibition" && (
          <React.Suspense fallback={null}>
          <Exhibition
            lang={lang}
            onSeeLive={() => {
            switchView("home");

            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              });
            });
          }}
        />
        </React.Suspense>
      )}

      {(
        (!isMobileProductPageActive && view === "home") ||
        (discoveryOpen && window.location.pathname.startsWith("/product/"))
      ) && (
        <>
          <section
            className="hero hero-carousel"
            onMouseEnter={() => {
              heroHoveredRef.current = true;
              setHeroPaused(true);
            }}
            onMouseLeave={() => {
              heroHoveredRef.current = false;
              setHeroPaused(false);
            }}
            onTouchStart={handleHeroTouchStart}
            onTouchEnd={handleHeroTouchEnd}
          >
            <div className="hero-carousel-track">
             {heroSlides.map((slide, index) => {
      const isActive = index === currentHero;

      const previousHeroIndex =
        (currentHero - 1 + heroSlides.length) % heroSlides.length;

      const nextHeroIndex =
        (currentHero + 1) % heroSlides.length;

      const isMobileViewport =
        typeof window !== "undefined" &&
        window.matchMedia("(max-width: 768px)").matches;

      const shouldLoadHeroImage =
        isActive ||
        (!isMobileViewport &&
          (index === previousHeroIndex ||
            index === nextHeroIndex));

      const isActionable =
        slide.actionPrimary === "shop" ||
        (
          slide.actionPrimary === "product" &&
          Boolean(slide.actionProductSlug)
        ) ||
        (
          slide.actionPrimary === "collection" &&
          Boolean(slide.actionCollection?.length)
        ) ||
        (
          slide.actionPrimary === "manifesto" &&
          Boolean(slide.manifestoType)
        );

      return (
        <article
          key={slide.id}
          className={`hero-slide ${isActive ? "active" : ""}`}
          aria-hidden={!isActive}
        >
          <div
            className={`hero-image-only ${
              isActionable ? "hero-image-clickable" : ""
            }`}
            role={isActionable ? "button" : undefined}
            tabIndex={isActionable && isActive ? 0 : undefined}
            aria-label={
              isActionable
                ? slide.actionLabel || slide.alt
                : undefined
            }
            onClick={() => {
              if (!isActionable || !isActive) return;

              handleHeroSlideAction(slide);
            }}
            onKeyDown={(event) => {
              if (!isActionable || !isActive) return;

              if (
                event.key !== "Enter" &&
                event.key !== " "
              ) {
                return;
              }

              event.preventDefault();
              handleHeroSlideAction(slide);
            }}
          >
            {shouldLoadHeroImage && (
              <picture>
                <source
                  media="(max-width: 768px)"
                  srcSet={slide.mobileImage || slide.image}
                />

                <img
                  className={`hero-image-only-img ${
                  isActive ? "is-active" : ""
                }`}
                  src={slide.desktopImage || slide.image}
                  alt={slide.alt || ""}
                  loading="eager"
                  fetchPriority={isActive ? "high" : "auto"}
                  draggable="false"
                />
             </picture>
            )}
          </div>
        </article>
      );
    })}
  </div>

  {heroSlides.length > 1 && (
    <>
      <button
        type="button"
        className="hero-carousel-arrow hero-carousel-arrow-left"
        onClick={prevHeroSlide}
        aria-label="Previous slide"
      />

      <button
        type="button"
        className="hero-carousel-arrow hero-carousel-arrow-right"
        onClick={nextHeroSlide}
        aria-label="Next slide"
      />

      <div
        className="hero-carousel-dots"
        role="tablist"
        aria-label="Hero slides"
      >
        {heroSlides.map((slide, index) => {
          const isActive = index === currentHero;

          return (
            <button
              key={slide.id}
              type="button"
              className={`hero-carousel-dot ${
                isActive ? "active" : ""
              }`}
              onClick={() => goToHeroSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={isActive}
              role="tab"
            >
              <span className="hero-carousel-dot-pill" />
            </button>
          );
        })}
      </div>
    </>
  )}
</section>

<section className="value-strip">
  <div>{tr.valueTry}</div>
  <div>{tr.valuePremium}</div>
  <div>{tr.valueDelivery}</div>
</section>

{/* PLAYNICE FRAGRANCE INTELLIGENCE — V6 */}
<section
  className={`playnice-discovery-portal section-wrap ${
    isHomeDiscoverySuspendedForProduct ? "is-suspended-for-product" : ""
  }`}
  aria-labelledby="playnice-discovery-trigger-label"
>
  <button
    type="button"
    className="playnice-discovery-trigger"
    onClick={() => {
      trackEvent("discovery_open", {
        lang,
        view,
      });

      discoveryOriginSurfaceRef.current = "home";
      clearDiscoveryHistoryMarker();
      resetDiscoverySession();
      setDiscoveryOpen(true);
    }}
    aria-expanded={discoveryOpen}
    aria-controls="playnice-discovery-panel"
  >
    <span className="playnice-discovery-orbit" aria-hidden="true">
      <span />
    </span>

    <span id="playnice-discovery-trigger-label">
      PLAYNICE FRAGRANCE INTELLIGENCE
    </span>

    <span className="playnice-discovery-trigger-arrow" aria-hidden="true">
      →
    </span>
  </button>

  {discoveryOpen && (
    <div
      className={`playnice-discovery-overlay ${
        isHomeDiscoverySuspendedForProduct
          ? "is-suspended-for-product"
          : isHomeDiscoveryHistoryReturn
            ? "is-history-restored"
            : ""
      }`}
      role="presentation"
      aria-hidden={isHomeDiscoverySuspendedForProduct ? "true" : undefined}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeDiscovery();
        }
      }}
    >
      <div
        id="playnice-discovery-panel"
        className={`playnice-discovery-panel ${
          discoveryResults.length > 0 ? "has-results" : ""
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="playnice-discovery-title"
      >
        <div className="playnice-discovery-panel-glow" aria-hidden="true" />
        <div className="playnice-discovery-panel-glow-secondary" aria-hidden="true" />

        <button
          type="button"
          className="playnice-discovery-close"
          onClick={closeDiscovery}
          aria-label={
            lang === "sr"
              ? "Zatvori Fragrance Intelligence"
              : "Close Fragrance Intelligence"
          }
        >
          ×
        </button>

        <div className="playnice-discovery-panel-head">
          <div className="playnice-discovery-eyebrow">
            <span className="playnice-discovery-orbit" aria-hidden="true">
              <span />
            </span>
            PLAYNICE FRAGRANCE INTELLIGENCE
          </div>

          <h2 id="playnice-discovery-title">
            {lang === "sr"
              ? "Reci nam šta želiš. Pronaći ćemo miris."
              : "Tell us what you want. We'll find the scent."}
          </h2>

          <p>
            {lang === "sr"
              ? "Ne trebaju ti filteri ni parfemski termini. Napiši priliku, budžet, stil, parfem koji voliš — ili ono što ne želiš."
              : "No filters or fragrance vocabulary required. Tell us the occasion, budget, style, a scent you love — or what you want to avoid."}
          </p>

          <div className="playnice-discovery-ai-note">
            <span className="playnice-discovery-ai-dot" aria-hidden="true" />
            <span>
              {lang === "sr"
                ? "PlayNice Fragrance Intelligence analizira stil, budžet, atmosferu i kontekst nošenja."
                : "PlayNice Fragrance Intelligence reads style, budget, mood, and wear context in one pass."}
            </span>
          </div>
        </div>

        <form
          className="playnice-discovery-search"
          onSubmit={(event) => {
            event.preventDefault();
            handleDiscoverySearch();
          }}
        >
          <div className={`playnice-discovery-input-wrap ${discoveryQuery ? "has-clear" : ""}`}>
            <span className="playnice-discovery-search-icon" aria-hidden="true">
              ✦
            </span>

            <input
              type="text"
              value={discoveryQuery}
              onChange={(event) => setDiscoveryQuery(event.target.value)}
              placeholder={
                lang === "sr"
                  ? "Npr. nešto sveže za leto do 15 €, ali ne previše citrusno..."
                  : "E.g. something fresh for summer under €15, but not too citrusy..."
              }
              autoFocus={
                typeof window !== "undefined" &&
                !window.matchMedia("(max-width: 680px)").matches
              }
              aria-label={
                lang === "sr"
                  ? "Opiši kakav parfem tražiš"
                  : "Describe the fragrance you are looking for"
              }
            />

            <FragranceVoiceDictation
              lang={lang}
              onTranscript={(spokenText) =>
                setDiscoveryQuery((previous) =>
                  [previous.trim(), spokenText].filter(Boolean).join(" ")
                )
              }
            />

            {discoveryQuery && (
              <button
                type="button"
                className="playnice-discovery-clear"
                onClick={() => {
                    setDiscoveryQuery("");
                    setDiscoveryResults([]);
                    setDiscoveryFeedback("");
                    setDiscoveryPage(1);
                  }}
                aria-label={lang === "sr" ? "Obriši upit" : "Clear query"}
              >
                ×
              </button>
            )}
          </div>

          <button
            type="submit"
            className="playnice-discovery-submit"
            disabled={!discoveryQuery.trim()}
          >
            <span>{lang === "sr" ? "Pronađi" : "Find"}</span>
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <div className="playnice-discovery-prompts">
          {DISCOVERY_PROMPTS.map((prompt) => {
            const promptText = lang === "sr" ? prompt.sr : prompt.en;

            return (
              <button
                key={prompt.en}
                type="button"
                className="playnice-discovery-prompt"
                onClick={() =>
                  handleDiscoverySearch(promptText, "prompt")
                }
              >
                <span>{promptText}</span>
                <span aria-hidden="true">↗</span>
              </button>
            );
          })}
        </div>

        {discoveryFeedback && (
          <div className="playnice-discovery-feedback" role="status">
            <span aria-hidden="true">✦</span>
            <p>{discoveryFeedback}</p>
          </div>
        )}

        {discoveryResults.length > 0 && (
          <div className="playnice-discovery-results">
            <div className="playnice-discovery-results-head">
              <div>
                <span className="playnice-discovery-results-kicker">
                  {lang === "sr" ? "ODABRANO ZA TEBE" : "SELECTED FOR YOU"}
                </span>

                <h3>
                  {lang === "sr"
                    ? "Najbolje rangirani mirisi za tvoj upit."
                    : "The best-ranked scents for your search."}
                </h3>
              </div>

              <button
                type="button"
                className="playnice-discovery-reset"
                onClick={() => {
                  setDiscoveryQuery("");
                  setDiscoveryResults([]);
                  setDiscoveryFeedback("");
                  setDiscoveryPage(1);
                }}
              >
                {lang === "sr" ? "Nova pretraga" : "New search"}
                <span aria-hidden="true">↻</span>
              </button>
            </div>

            <div
              key={discoveryPage}
              className="playnice-discovery-grid"
            >
              {visibleDiscoveryResults.map((result, index) => {
                const globalRank = discoveryPageStart + index + 1;
                const {
                  matchLabel,
                  sizeLabel,
                  priceLabel,
                  refinedReason,
                } = getDiscoveryResultPresentation(
                  result,
                  lang
                );

                return (
                  <article
                    key={result.product.id}
                    className="playnice-discovery-card"
                  >
                    <button
                      type="button"
                      className="playnice-discovery-card-main"
                      onClick={() => {
                        const searchContext =
                          discoverySearchContextRef.current;

                        const analyticsListContext = {
                          listId:
                            "fragrance-intelligence-results",
                          listName:
                            "Fragrance Intelligence Results",
                          index: globalRank,
                        };

                        trackProductSelection({
                          product: result.product,
                          ...analyticsListContext,
                          variant: sizeLabel,
                        });

                        trackEvent(
                          "discovery_result_click",
                          buildDiscoveryResultClickParams({
                            result,
                            rank: globalRank,
                            lang,
                            searchContext,
                          })
                        );

                        discoveryAttributionRef.current =
                          buildDiscoveryAttribution({
                            result,
                            rank: globalRank,
                            clickedAt: Date.now(),
                            searchContext,
                          });

                        const opensHomeQuickView =
                          discoveryOriginSurfaceRef.current === "home" &&
                          !isMobileProductModal();

                        if (opensHomeQuickView) {
                          window.dispatchEvent(
                            new CustomEvent("playnice:desktop-quick-view", {
                              detail: {
                                productId: result.product.id,
                                source: "discovery",
                                analyticsListContext,
                              }
                            })
                          );

                          return;
                        }

                        if (
                          discoveryOriginSurfaceRef.current === "home" &&
                          isMobileProductModal()
                        ) {
                          window.history.replaceState(
                            {
                              ...(window.history.state || {}),
                              playniceDiscoveryOpen: true,
                              playniceDiscoveryQuery: discoveryQuery,
                            },
                            "",
                            window.location.pathname + window.location.search
                          );
                        }

                        setDiscoveryOpen(false);

                        openProductModal(result.product, {
                          changeView: false,
                          preferredSize: sizeLabel,
                          originSurface: "discovery",
                          analyticsListContext,
                        });

                        requestAnimationFrame(() => {
                          requestAnimationFrame(() => {
                            window.scrollTo({
                              top: 0,
                              left: 0,
                              behavior: "smooth",
                            });
                          });
                        });
                      }}
                      aria-label={
                        lang === "sr"
                          ? `Otvori ${result.product.name}`
                          : `Open ${result.product.name}`
                      }
                    >
                      <div className="playnice-discovery-card-topline">
                        <span className="playnice-discovery-rank">
                          {String(globalRank).padStart(2, "0")}
                        </span>

                        <span
                          className={`playnice-discovery-match ${
                            globalRank === 1 ? "is-best" : ""
                          }`}
                        >
                          <span aria-hidden="true" />
                          {matchLabel}
                        </span>
                      </div>

                      <div className="playnice-discovery-image">
                        <img
                          src={getProductThumbnail(result.product.image)}
                          alt={result.product.name}
                          loading="lazy"
                          decoding="async"
                        />
                        <span
                          className="playnice-discovery-image-aura"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="playnice-discovery-card-copy">
                        <span className="playnice-discovery-category">
                          {result.product.category}
                        </span>

                        <h4>{result.product.name}</h4>

                        <p className="playnice-discovery-why">
                          {refinedReason}
                        </p>
                      </div>

                      <div className="playnice-discovery-card-foot">
                        <div className="playnice-discovery-price">
                          {sizeLabel && <strong>{sizeLabel}</strong>}
                          {priceLabel && <span>{priceLabel}</span>}
                        </div>

                        <span className="playnice-discovery-view">
                          {lang === "sr" ? "Pogledaj" : "View"}
                          <span aria-hidden="true">→</span>
                        </span>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>

            {discoveryTotalPages > 1 && (
              <div
                className="playnice-discovery-pagination"
                aria-label={
                  lang === "sr"
                    ? "Stranice rezultata Fragrance Intelligence"
                    : "Fragrance Intelligence result pages"
                }
              >
                <button
                  type="button"
                  className="playnice-discovery-page-button"
                  disabled={discoveryPage === 1}
                  onClick={() =>
                    setDiscoveryPage((current) =>
                      Math.max(1, current - 1)
                    )
                  }
                >
                  <span aria-hidden="true">←</span>
                  {lang === "sr" ? "Prethodno" : "Previous"}
                </button>

                <span
                  className="playnice-discovery-page-status"
                  aria-live="polite"
                >
                  <strong>
                    {discoveryPageStart + 1}–
                    {Math.min(
                      discoveryPageStart + DISCOVERY_RESULTS_PER_PAGE,
                      discoveryResults.length
                    )}
                  </strong>

                  <span>/</span>

                  <span>{discoveryResults.length}</span>
                </span>

                <button
                  type="button"
                  className="playnice-discovery-page-button"
                  disabled={discoveryPage === discoveryTotalPages}
                  onClick={() =>
                    setDiscoveryPage((current) =>
                      Math.min(discoveryTotalPages, current + 1)
                    )
                  }
                >
                  {lang === "sr" ? "Sledeće" : "Next"}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )}
</section>
{/* PLAYNICE FRAGRANCE INTELLIGENCE — V6 END */}

<section
  className="new-arrivals-section section-wrap"
  aria-labelledby="new-arrivals-title"
>
  <div className="new-arrivals-head">
    <h2 id="new-arrivals-title">
  {lang === "sr"
    ? "Upravo stiglo. Tvoj sledeći signature miris je možda baš ovde."
    : "Just landed. Your next signature scent is waiting."}
    </h2>

  <button
    type="button"
    className="new-arrivals-view-all"
    onClick={goToShop}
  >
    {lang === "sr"
      ? "Pogledaj sve novitete"
      : "Explore new arrivals"}

    <span aria-hidden="true">→</span>
  </button>
</div>

{newArrivalProducts.length > 0 && (
  <div className="new-arrivals-marquee">
    <div className="new-arrivals-track">
      {[false, true].map((isClone, groupIndex) => (
        <div
          key={groupIndex}
          className="new-arrivals-group"
          aria-hidden={isClone ? "true" : undefined}
        >
          {newArrivalProducts.map((product, productIndex) => {
            const minPrice = getMinPrice(product);
            const isWishlisted = wishlist.includes(product.id);

            return (
              <div
                key={`${groupIndex}-${product.id}`}
                className="new-arrival-card-shell"
              >
                <button
                  type="button"
                  className="new-arrival-card"
                  tabIndex={isClone ? -1 : 0}
                  onClick={() => {
                    const analyticsListContext = {
                      listId: "home-just-in",
                      listName: "Home Just In",
                      index: productIndex + 1,
                    };

                    trackProductSelection({
                      product,
                      ...analyticsListContext,
                    });

                    openProductModal(product, {
                      changeView: false,
                      analyticsListContext,
                    });
                  }}
                  aria-label={
                    isClone
                      ? undefined
                      : lang === "sr"
                      ? `Otvori ${product.name}`
                      : `Open ${product.name}`
                  }
                >
                  <span className="new-arrival-card-badge">
                    {lang === "sr" ? "NOVO" : "JUST IN"}
                  </span>

                  <span className="new-arrival-card-image-wrap">
                    <img
                      key={product.slug}
                      src={productDisplayImage(product,{thumbnail:true,originalThumbnail:getProductThumbnail(product.image)})}
                      alt={isClone ? "" : product.name}
                      className="new-arrival-card-image"
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                      onError={(event)=>fallbackProductImage(event,product,getProductThumbnail(product.image))}
                    />
                  </span>

                  <span className="new-arrival-card-name">
                    {product.name}
                  </span>

                  <span className="new-arrival-card-price">
                    {lang === "sr" ? "Već od" : "From"} €{minPrice}
                  </span>
                </button>

                <button
                  type="button"
                  className={`wishlist-btn new-arrival-wishlist-btn ${
                    isWishlisted ? "active" : ""
                  }`}
                  tabIndex={isClone ? -1 : 0}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleWishlist(product.id);
                  }}
                  aria-label={
                    isWishlisted
                      ? lang === "sr"
                        ? `Ukloni ${product.name} iz Private Selection`
                        : `Remove ${product.name} from Private Selection`
                      : lang === "sr"
                      ? `Dodaj ${product.name} u Private Selection`
                      : `Add ${product.name} to Private Selection`
                  }
                >
                  <span className="heart-icon" aria-hidden="true">
                    ♥
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  </div>
)}
</section>

<section
  className="discovery-showcase section-wrap"
  aria-labelledby="discovery-showcase-title"
>
  <div className="discovery-showcase-head">
    <p className="section-kicker">Discovery Sets</p>

    <h2 id="discovery-showcase-title">
      {lang === "sr"
        ? "Izaberi svoj Discovery Set"
        : "Choose your Discovery Set"}
    </h2>

    <p>
      {lang === "sr"
        ? "Pet mirisa. Jedan set. Bez kupovine na slepo."
        : "Five fragrances. One set. No blind buying."}
    </p>
  </div>

  <div className="discovery-showcase-grid">
    <article className="discovery-showcase-card discovery-showcase-card-designer">
      <div className="discovery-showcase-copy">
        <span className="discovery-showcase-type">
          Designer &amp; Niche
        </span>

        <h3>
          {lang === "sr"
            ? "Napravi svoj signature set"
            : "Build your signature set"}
          <span className="discovery-showcase-title-period" aria-hidden="true">.</span>
        </h3>

        <p>
          {lang === "sr"
            ? "5 × 2ml · 10% popusta · surprise sample"
            : "5 × 2ml · 10% off · surprise sample"}
        </p>
      </div>

      <button
        type="button"
        className="gold-button discovery-showcase-button discovery-pulse-button"
        onClick={() => openDiscoveryBuilder("designerNiche")}
      >
        {lang === "sr" ? "Napravi set" : "Build set"}
      </button>
    </article>

    <article className="discovery-showcase-card discovery-showcase-card-arabian">
      <div className="discovery-showcase-copy">
        <span className="discovery-showcase-type">
          Arabian
        </span>

        <h3>
          {lang === "sr"
            ? "Otkrij svet Arabian parfema"
            : "Discover Arabian perfumery"}
          <span className="discovery-showcase-title-period" aria-hidden="true">.</span>
        </h3>

        <p>
          {lang === "sr"
            ? "5 × 5ml · 10% popusta · surprise sample"
            : "5 × 5ml · 10% off · surprise sample"}
        </p>
      </div>

      <button
        type="button"
        className="gold-button discovery-showcase-button discovery-pulse-button discovery-pulse-button-delayed"
        onClick={() => openDiscoveryBuilder("arabian")}
      >
        {lang === "sr" ? "Napravi set" : "Build set"}
      </button>
    </article>
  </div>
</section>

            <section className="homepage-shop-preview section-wrap">
              <div className="section-head">
                <p className="section-kicker">{tr.privateSelection}</p>
                <h2>{tr.bestsellersTitle}</h2>
                <p>{tr.bestsellersText}</p>
              </div>

              <div className="product-grid">
                {homeBestsellerProducts.map(
                  (product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      wishlist={wishlist}
                      toggleWishlist={toggleWishlist}
                      sprayingWishlistId={sprayingWishlistId}
                      changeViewOnOpen={false}
                      analyticsListId="home-bestsellers"
                      analyticsListName="Home Bestsellers"
                      analyticsIndex={index + 1}
                      mobileProfileLabel={
                        productCopyBySlug[product.slug]?.miniTag?.[lang] || ""
                      }
                    />
                  )
                )}
              </div>

              <div className="section-cta-center">
                <button className="gold-button" type="button" onClick={goToShop}>
                  {tr.viewFullCollection}
                </button>
              </div>
            </section>

                        <div className="section-divider">
              <span />
            </div>

            <section
  id="how-it-works"
  className="why-how-section section-wrap"
  aria-label={
    lang === "sr"
      ? "Zašto PlayNice postoji i kako funkcionišu dekanti"
      : "Why PlayNice exists and how decants work"
  }
>
  <article className="why-how-card why-how-card-identity identity-layer">
    <div className="identity-layer-inner">
      <p className="section-kicker identity-kicker">
        {lang === "sr"
          ? "Zašto PlayNice postoji"
          : "Why PlayNice exists"}
      </p>

      <div className="identity-layer-grid">
        <div className="identity-statement">
          <h2>
            {lang === "sr"
              ? "Luksuz treba da deluje lično pre nego što deluje skupo."
              : "Luxury should feel personal before it feels expensive."}
          </h2>

          <p className="identity-subline">
            {lang === "sr"
              ? "Neke bočice su skupe. Kupovina na slepo je skuplja."
              : "Some bottles are expensive. Blind buying is worse."}
          </p>
        </div>

        <div className="identity-copy">
          <p>
            {lang === "sr"
              ? "PlayNice je nastao za ljude koji žele da osete parfem pre nego što se vežu za celu bočicu."
              : "PlayNice was built for people who want to feel a fragrance before committing to a bottle."}
          </p>

          <p>
            {lang === "sr"
              ? "Ne kroz reklame ni hajp — već kroz vreme, kožu, sećanje i pravi trenutak."
              : "Not through ads or hype — through time, skin, memory and the right moment."}
          </p>

          <p className="identity-rhythm">
            {lang === "sr"
              ? "Jer najbolji parfemi ne mirišu skupo. Mirišu poznato."
              : "Because the best fragrances don’t smell expensive. They smell familiar."}
          </p>

          <div className="identity-signature">
            <span>
              {lang === "sr"
                ? "Probaj pre kupovine."
                : "Try before you buy."}
            </span>

            <strong>Remember. PlayNice.</strong>
          </div>
        </div>
      </div>
    </div>
  </article>

  <article className="why-how-card why-how-card-how how-request-panel how-request-panel-left">
    <div className="section-head how-it-works-head">
      <p className="section-kicker">
        {lang === "sr" ? "Kako funkcioniše?" : "How it works"}
      </p>

      <h2>
        {lang === "sr"
          ? "Kako funkcionišu dekanti?"
          : "How decants work?"}
      </h2>

      <p>
        {lang === "sr"
          ? "Jednostavan i pametan način da pronađeš pravi parfem pre kupovine pune bočice."
          : "A simple and smart way to find the right fragrance before buying a full bottle."}
      </p>
    </div>

    <div className="how-it-works-grid how-it-works-grid-compact">
      <article className="how-it-works-card">
        <span className="how-it-works-number">01</span>

        <h3>
          {lang === "sr" ? "Šta su dekanti?" : "What are decants?"}
        </h3>

        <p>
          {lang === "sr"
            ? "Manja, pažljivo presuta pakovanja originalnih parfema."
            : "Smaller, carefully decanted portions of original fragrances."}
        </p>
      </article>

      <article className="how-it-works-card">
        <span className="how-it-works-number">02</span>

        <h3>
          {lang === "sr" ? "Zašto su korisni?" : "Why they matter?"}
        </h3>

        <p>
          {lang === "sr"
            ? "Možeš da probaš miris na svojoj koži pre kupovine pune bočice."
            : "They let you test a fragrance on your skin before committing to a full bottle."}
        </p>
      </article>

      <article className="how-it-works-card">
        <span className="how-it-works-number">03</span>

        <h3>
          {lang === "sr"
            ? "Zašto je pametnije?"
            : "Why is it smarter?"}
        </h3>

        <p>
          {lang === "sr"
            ? "Manji rizik, manji trošak i više parfema za rotaciju."
            : "Lower risk, lower cost, and more room to build a fragrance rotation."}
        </p>
      </article>
    </div>

    <div className="how-it-works-cta how-it-works-cta-compact">
      <button
        className="ghost-button"
        type="button"
        onClick={() => setHowItWorksOpen(true)}
      >
        {lang === "sr" ? "Saznaj više" : "Learn more"}
      </button>
    </div>
  </article>
</section>

            {view !== "global-voices" && shouldShowMobileSponsoredAd && (
  <section
    className="mobile-sponsored-ad-wrap"
    aria-label={lang === "sr" ? "Sponzorisani partner" : "Sponsored partner"}
  >
    <a
      className="mobile-sponsored-ad mobile-sponsored-ad-micro"
      href={mobileSponsoredAd.href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      onClick={() =>
  handleSponsoredAdClick(mobileSponsoredAd, "mobile_sponsored_bar")
}
    >
      <span className="mobile-sponsored-ad-side mobile-sponsored-ad-side-left">
        <span className="mobile-sponsored-ad-label">
          {mobileSponsoredAd.label}
        </span>
      </span>

      <span className="mobile-sponsored-ad-textblock">
        <span className="mobile-sponsored-ad-title-inline">
          {lang === "sr" ? "Aloe Vera napici" : "Aloe Vera Drinks"}
        </span>

        <span className="mobile-sponsored-ad-subtitle-inline">
          {lang === "sr"
            ? "Istraži Forever Living aloe vera napitke."
            : "Explore Forever Living aloe vera drinks."}
        </span>
      </span>

      <span className="mobile-sponsored-ad-side mobile-sponsored-ad-side-right">
        {mobileSponsoredAd.logoSrc ? (
          <img
            src={mobileSponsoredAd.logoSrc}
            alt={mobileSponsoredAd.logoAlt || "Forever Living"}
            className="mobile-sponsored-ad-logo"
            loading="lazy"
          />
        ) : (
          <span className="mobile-sponsored-ad-icon" aria-hidden="true">
            {mobileSponsoredAd.icon}
          </span>
        )}
      </span>
    </a>
  </section>
)}

<section className="community-requests-section section-wrap">
  <div className="how-request-panel scent-request-panel community-request-panel-full">
  <p className="section-kicker scent-request-kicker">
    {lang === "sr" ? "Zahtevi zajednice" : "Community requests"}
  </p>

  <h2>
    {lang === "sr"
      ? "Koji parfem bi voleo da probaš?"
      : "What should we decant next?"}
  </h2>

  <p className="scent-request-copy">
    {lang === "sr"
      ? "Najbolji dropovi često krenu od jedne poruke."
      : "Some of our best drops started with a simple request."}
  </p>

  <form className="scent-request-form" onSubmit={handleScentRequestSubmit}>
    <input
      type="text"
      maxLength={120}
      value={scentRequestValue}
      onChange={(event) => setScentRequestValue(event.target.value)}
      placeholder={lang === "sr" ? "Npr. Xerjoff Naxos" : "E.g. Xerjoff Naxos"}
      aria-label={
        lang === "sr"
          ? "Ime parfema koji želiš da probaš"
          : "Name of the fragrance you want to try"
      }
    />

    <button type="submit" disabled={scentRequestSubmitting}>
      {scentRequestSubmitting
        ? lang === "sr"
          ? "Šaljemo..."
          : "Sending..."
        : lang === "sr"
          ? "Predloži parfem"
          : "Request this scent"}
      <span>→</span>
    </button>
  </form>

  {scentRequestStatus && (
    <p className="scent-request-status">{scentRequestStatus}</p>
  )}

  <div className="community-requests-box">
    <div className="community-requests-head">
      <span>
        {lang === "sr" ? "Zahtevi zajednice uživo" : "Live community requests"}
      </span>

      <small>{lang === "sr" ? "Najtraženije" : "Most wanted"}</small>
    </div>

    <div className="community-most-wanted-board">
  <div className="community-most-wanted-top">
    <button
  type="button"
  className="community-most-wanted-journal-link"
    onClick={() => {
    const communityArticle = journalArticles.find(
      (article) => article.id === 13
    );

    if (communityArticle) {
      handleJournalArticleOpen(communityArticle);
    }
  }}
>
  {lang === "sr"
    ? "Priča iza Community Requests"
    : "The story behind Community Requests"}
  <span>→</span>
  </button>

    <small>
  {lang === "sr"
    ? "Do 3 glasa u 24h · isti parfem ponovo nakon 3 dana"
    : "Up to 3 votes in 24h · same fragrance again after 3 days"}
    </small>
  </div>

  <div className="community-most-wanted-list">
    {communityRequests
      .filter((request) => !findExistingProductByRequest(request.name))
      .sort((a, b) => b.votes - a.votes)
      .map((request, index) => {

        const trend = communityRequestTrends[request.name] || "same";
        const rank = String(index + 1).padStart(2, "0");

        return (
          <button
            key={request.name}
            type="button"
            className={`community-most-wanted-item ${
              index === 0 ? "is-leading" : ""
            }`}
            onClick={() => handleCommunityRequestVote(request.name)}
          >
            <span className="community-most-wanted-rank">
              {rank}
            </span>

<div className="community-most-wanted-name-wrap">
  <span className="community-most-wanted-name">
    {request.name}
  </span>

  {isNewRequest(request) && (
    <span className="community-request-new-badge">
      NEW
    </span>
  )}

  {index === 0 ? (
    <span className="community-request-most-wanted-badge">
      👑 MOST WANTED
    </span>
  ) : communityTopThreeEntries[request.name] ? (
    <span className="community-request-top3-badge">
      🥉 TOP 3
    </span>
  ) : request.votes >= 3 && index > 2 ? (
    <span className="community-request-heating-badge">
      🔥 HEATING UP
    </span>
  ) : null}
</div>

<span
  className={`community-most-wanted-trend trend-${trend}`}
  aria-hidden="true"
>
  {trend === "up" ? "↗" : trend === "down" ? "↘" : "—"}
</span>

<strong>{request.votes}</strong>
          </button>
        );
      })}
  </div>
</div>

{sortedExistingCollectionRequests.length > 0 && (
  <div className="already-in-collection-strip">
    <div className="already-in-collection-head">
      <span className="already-in-collection-kicker">
        {lang === "sr"
          ? "Od zahteva do kolekcije ✦"
          : "From request to collection ✦"}
      </span>

      <p className="already-in-collection-intro">
        {lang === "sr"
          ? "Tražili ste ih. Neki su stigli."
          : "You asked. Some of them made it."}
      </p>
    </div>

    <div className="already-in-collection-list">
      {sortedExistingCollectionRequests.slice(0, 10).map((item, index) => {
        const product =
          item.product || findExistingProductByRequest(item.name);

        const lockedVotes = item.displayVotes;
        const rank = String(index + 1).padStart(2, "0");

        const editorialCopy =
          index === 0
            ? lang === "sr"
              ? "Teško je ignorisati toliko glasova."
              : "Hard to ignore."
            : index === 1
              ? lang === "sr"
                ? "Tražili ste. Pronašli smo ga."
                : "You asked. We found it."
              : index === 2
                ? lang === "sr"
                  ? "Zajednica je pogurala ovaj."
                  : "Community made this one happen."
                : "";

        return (
          <button
            key={item.name}
            type="button"
            className={`already-in-collection-item ${
              index < 3 ? "is-featured" : ""
            }`}
            onClick={() => {
              if (!product) return;

              setScentRequestStatus(
                lang === "sr"
                  ? `Otvaramo ${product.name}. Već je deo PlayNice kolekcije.`
                  : `Opening ${product.name}. Already in our collection.`
              );

              if (window.matchMedia("(min-width: 769px)").matches) {
                window.dispatchEvent(
                  new CustomEvent("playnice:desktop-quick-view", {
                    detail: {
                      productId: product.id,
                      source: "scent-request",
                    },
                  })
                );
              } else {
                openProductFromRequest(product);
              }
            }}
          >
            <span className="already-in-collection-rank">
              {rank}
            </span>

            <span className="already-in-collection-copy">
              <span className="already-in-collection-name">
                {item.name}
              </span>

              <span className="already-in-collection-meta">
                <strong>
                  {lockedVotes}{" "}
                  {lang === "sr" ? "glasova" : "requests"}
                </strong>

                {editorialCopy && (
                  <em>{editorialCopy}</em>
                )}
              </span>
            </span>

            <span
              className="already-in-collection-arrow"
              aria-hidden="true"
            >
              →
            </span>
          </button>
        );
      })}

      {sortedExistingCollectionRequests.length > 10 && (
        <span className="already-in-collection-more-wrap">
          <em className="already-in-collection-more">
            +{sortedExistingCollectionRequests.length - 10}{" "}
            {lang === "sr" ? "još" : "more"}
          </em>

          <span className="already-in-collection-tooltip">
            {sortedExistingCollectionRequests
              .slice(10)
              .map((item) => item.name)
              .join(" • ")}
          </span>
        </span>
      )}
    </div>
  </div>
)}
  </div>
    </div>
      </section>

            <div className="section-divider">
              <span />
            </div>

            <section className="featured-section section-wrap impact-split-section">
              <div className="impact-video-column">
                <div className="impact-video-frame" ref={videoFrameRef}>
  <video
    ref={videoRef}
    key={currentVideo}
    muted
    playsInline
    preload={shouldLoadVideo ? "metadata" : "none"}
    onEnded={goToNextVideo}
    onPlay={() => setIsVideoPaused(false)}
    onPause={() => setIsVideoPaused(true)}
  >
    {shouldLoadVideo && (
      <source src={heroVideos[currentVideo]} type="video/mp4" />
    )}
  </video>

  <div className="impact-video-badge">PLAYNICE FILM</div>

  <div className="impact-video-controls">
    <button type="button" onClick={goToPrevVideo} aria-label="Previous film">
      ‹
    </button>

    <button type="button" onClick={toggleVideoPlayback} aria-label="Play or pause film">
      {isVideoPaused ? "Play" : "Pause"}
    </button>

    <button type="button" onClick={goToNextVideo} aria-label="Next film">
      ›
    </button>
  </div>

  <div className="impact-video-dots">
    {heroVideos.map((_, index) => (
      <button
        key={index}
        type="button"
        className={index === currentVideo ? "is-active" : ""}
        onClick={() => selectVideo(index)}
        aria-label={`Go to film ${index + 1}`}
      />
    ))}
  </div>
</div>

                <div className="impact-video-panel">
                  <div className="impact-video-panel-content">
                    <span className="impact-video-eyebrow">
                      {lang === "sr" ? "PLAYNICE CONCEPT" : "PLAYNICE CONCEPT"}
                    </span>

                    <h3>
                      {lang === "sr"
                        ? "Probaj pre nego što se odlučiš."
                        : "Try before you commit."}
                    </h3>

                    <p>
                      {lang === "sr"
                        ? "Isprobaj na koži kroz 5ml ili 10ml dekante. Bez rizika. Samo pravi izbor."
                        : "Experience it on skin first. 5ml and 10ml decants. No risk. Just the right decision."}
                    </p>

                    <button
                      className="impact-video-cta"
                      type="button"
                      onClick={goToShop}
                    >
                      {lang === "sr" ? "Istraži kolekciju" : "Explore collection"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="impact-products-column">
                <div className="section-head impact-head">
                  <p className="section-kicker">{tr.highlightsKicker}</p>
                  <h2>{tr.highlightsTitle}</h2>
                  <p>{tr.highlightsText}</p>
                </div>

                <div className="impact-products-panel">
                  <article className="impact-products-merged-card">
                    <div className="impact-product-row">
                      <button
                        type="button"
                        className="impact-product-image-button"
                        onClick={() => openImpactProductModal(impactProducts[0])}
                        aria-label="Afnan 9PM Rebel"
                      >
                        <div className="impact-product-image-wrap">
                          <img
                            src="/products/9pm.png"
                            alt="Afnan 9PM Rebel"
                            className="impact-product-image"
                          />
                        </div>
                      </button>

                      <div className="impact-product-copy">
                        <div className="impact-product-topline">
                          <span className="impact-product-tag">{tr.campaignPick}</span>
                        </div>

                        <h3>Afnan 9PM Rebel</h3>
                        <p>{tr.rebelCardText}</p>

                        <div className="impact-product-actions">
                          <button
                            className="inline-link impact-inline-link"
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              addHeroBottleToCart();
                            }}
                          >
                            {tr.add100ml}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="impact-product-divider" />

                    <div className="impact-product-row">
                      <button
                        type="button"
                        className="impact-product-image-button"
                        onClick={() => openImpactProductModal(impactProducts[1])}
                        aria-label="Khadlaj Island Dreams Extrait de Parfum"
                      >
                        <div className="impact-product-image-wrap">
                          <img
                            src="/products/island.png"
                            alt="Khadlaj Island Dreams Extrait de Parfum"
                            className="impact-product-image"
                          />
                        </div>
                      </button>

                      <div className="impact-product-copy">
                        <div className="impact-product-topline">
                          <span className="impact-product-tag">{tr.summerHit}</span>
                        </div>

                        <h3>Khadlaj Island Dreams Extrait de Parfum</h3>
                        <p>{tr.islandDreamsText}</p>
                      </div>
                    </div>

                    <div className="impact-product-divider" />

                    <div className="impact-product-row">
                      <button
                        type="button"
                        className="impact-product-image-button"
                        onClick={() => openImpactProductModal(impactProducts[2])}
                        aria-label="Arabiyat Prestige Marwa"
                      >
                        <div className="impact-product-image-wrap">
                          <img
                            src="/products/marwa.png"
                            alt="Arabiyat Prestige Marwa"
                            className="impact-product-image"
                          />
                        </div>
                      </button>

                      <div className="impact-product-copy">
                        <div className="impact-product-topline">
                          <span className="impact-product-tag">{tr.arabianEdge}</span>
                        </div>

                        <h3>Arabiyat Prestige Marwa</h3>
                        <p>{tr.marwaText}</p>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </section>

            <div className="section-divider">
              <span />
            </div>

            <section className="catalog-download-section">
              <div className="catalog-download-card">
                <div className="catalog-download-copy">
                  <p className="catalog-download-kicker">
                    {lang === "sr" ? "PLAYNICE KATALOG" : "PLAYNICE CATALOG"}
                  </p>

                  <h2>
                    {lang === "sr" ? "Preuzmi katalog." : "Download the catalog."}
                  </h2>

                  <p>
                    {lang === "sr"
                      ? "Brz pregled parfema, dostupnih militraža i cena. Idealno za lako deljenje, brzo pregledanje i poručivanje."
                      : "A quick overview of fragrances, available sizes, and prices. Perfect for easy sharing, fast browsing, and ordering."}
                  </p>
                </div>

                <div className="catalog-download-actions">
                  <a
                    className="catalog-download-button recommended"
                    href="/catalog-dark.pdf"
                    onClick={(e) => {
                      e.preventDefault();
                      openCatalogPreview("/catalog-dark.pdf");
                    }}
                  >
                    <span className="recommended-badge">Recommended</span>
                    {lang === "sr" ? "Premium katalog" : "Premium catalog"}
                  </a>

                  <a
                    className="catalog-download-button secondary"
                    href="/catalog-clean.pdf"
                    download
                    target="_blank"
                    rel="noreferrer"
                  >
                    {lang === "sr" ? "Brzi cenovnik" : "Quick price list"}
                  </a>

                  <span className="catalog-download-note">
                    {lang === "sr" ? "DM / print verzije" : "DM / print versions"}
                  </span>
                </div>
              </div>
            </section>

            <MobilePartnerSpotlight lang={lang} />

            <section
              className={`closing-section section-wrap ${
                closingVisible ? "is-visible" : ""
              }`}
            >
              <div className="closing-shell">
                <p className="closing-kicker">
                  {lang === "sr" ? "ZAVRŠNI UTISAK" : "FINAL IMPRESSION"}
                </p>

                <h2 className="closing-title">
                  {lang === "sr"
                    ? "Biraj miris koji želiš da pamte."
                    : "Choose the scent they’ll remember."}
                </h2>

                <p className="closing-text">
                  {lang === "sr"
                    ? "Probaj pre kupovine. Otkrij designer, niche i Arabian parfeme kroz pažljivo birane dekante, pre nego se odlučiš za punu bočicu."
                    : "Try before you buy. Discover designer, niche and Arabian fragrances through carefully curated decants before committing to a full bottle."}
                </p>

                <div className="closing-actions">
                  <button
                    type="button"
                    className="gold-button"
                    onClick={goToShop}
                  >
                    {lang === "sr" ? "Istraži kolekciju" : "Explore Collection"}
                  </button>

                  <button
                    type="button"
                    className="ghost-button"
                    onClick={goToShop}
                  >
                    Private Selection
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

          {!isMobileProductPageActive && view === "shop" && (
  <>
    <section className="shop-section section-wrap">
  <div className="shop-top shop-collection-intro">
    <div className="shop-collection-copy">

      <h2 className="shop-collection-title">{tr.shopTitle}</h2>

      <p className="shop-subtext shop-collection-subtext">{tr.shopText}</p>
    </div>
  </div>

  <MobileShopV2
    lang={lang}
    scentMood={scentMood}
    onScentMoodChange={setScentMood}
    searchTerm={searchTerm}
    onSearchTermChange={setSearchTerm}
    category={category}
    categoryOptions={categoryOptions}
    onCategoryChange={setCategory}
    season={season}
    seasonOptions={seasonOptions}
    onSeasonChange={setSeason}
    sortBy={sortBy}
    sortOptions={sortOptions}
    onSortChange={setSortBy}
  />

  <div
    className="shop-value-anchor shop-value-anchor-compact"
    aria-label={lang === "sr" ? "Zašto probati pre kupovine" : "Why try before you buy"}
  >
    <div className="shop-value-anchor-inner">
      <div className="shop-value-anchor-copy">
        <span className="shop-value-anchor-eyebrow">
          {lang === "sr" ? "PLAYNICE PRISTUP" : "THE PLAYNICE WAY"}
        </span>

        <h2 className="shop-value-anchor-title">
          {lang === "sr"
            ? "Probaj miris pre pune bočice."
            : "Try the scent before the full bottle."}
        </h2>

        <p className="shop-value-anchor-text">
          {lang === "sr"
            ? "Designer i niche parfemi često koštaju €80–€200+. Kod PlayNice možeš da ih upoznaš već od €3."
            : "Designer and niche bottles often cost €80–€200+. With PlayNice, you can get to know them from €3."}
        </p>
      </div>

      <div className="shop-value-anchor-points">
        <div className="shop-value-anchor-point">
          <span className="shop-value-anchor-point-value">€80–€200+</span>
          <span className="shop-value-anchor-point-label">
            {lang === "sr"
              ? "pune designer i niche bočice"
              : "designer and niche full bottles"}
          </span>
        </div>

        <div className="shop-value-anchor-point shop-value-anchor-point-highlight">
          <span className="shop-value-anchor-point-value">€3+</span>
          <span className="shop-value-anchor-point-label">
            {lang === "sr"
              ? "dovoljno da probaš pre kupovine"
              : "enough to try before you buy"}
          </span>
        </div>
      </div>

      <p className="shop-value-anchor-note">
        {lang === "sr"
          ? "Manje rizika. Više sigurnosti. Bolja odluka."
          : "Less risk. More certainty. A better decision."}
      </p>
    </div>
  </div>

      <div className="shop-toolbar shop-toolbar-compact">
  <div className="toolbar-group toolbar-group-search">
    <label htmlFor="shop-search">
      {lang === "sr" ? "Brend ili parfem" : "Brand or fragrance"}
    </label>

    <div className="compact-search-shell shop-voice-search">
      <span className="compact-search-icon" aria-hidden="true">
        ⌕
      </span>

      <input
        id="shop-search"
        type="text"
        placeholder={
          lang === "sr"
            ? "Pretraži brend ili parfem..."
            : "Search brand or fragrance..."
        }
        value={searchTerm}
        onChange={(e) => {
  setSearchTerm(e.target.value);
  setHeroCollectionFilter(null);
  setHeroCollectionTitle("");
}}
      />
      <FragranceVoiceDictation
        lang={lang}
        onTranscript={(spokenText) => {
          setSearchTerm(spokenText);
          setHeroCollectionFilter(null);
          setHeroCollectionTitle("");
        }}
      />
    </div>
  </div>

  <div className="toolbar-row-controls">
    <div className="toolbar-group toolbar-group-category">
      <label id="shop-category-label">{tr.categoryLabel}</label>

      <div
        className={`premium-category-select ${
          categoryMenuOpen ? "open" : ""
        }`}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setCategoryMenuOpen(false);
          }
        }}
      >
        <button
          type="button"
          className="premium-category-trigger"
          aria-labelledby="shop-category-label"
          aria-expanded={categoryMenuOpen}
          aria-controls="shop-category-menu"
          onClick={() => {
  setSeasonMenuOpen(false);
  setSortMenuOpen(false);
  setCategoryMenuOpen((open) => !open);
}}
        >
          <span className="premium-filter-trigger-copy">
            <span className="premium-filter-trigger-label">
              {tr.categoryLabel}
            </span>
            <span className="premium-filter-trigger-value">
              {selectedCategory.label}
            </span>
          </span>
          <span className="premium-category-arrow" aria-hidden="true">
            ▾
          </span>
        </button>

        {categoryMenuOpen && (
          <div
            id="shop-category-menu"
            className="premium-category-menu"
            role="listbox"
            aria-labelledby="shop-category-label"
          >
            {categoryOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={category === option.value}
                className={`premium-category-option ${
                  category === option.value ? "active" : ""
                }`}
                onClick={() => {
                  setCategory(option.value);
                  setCategoryMenuOpen(false);
                }}
              >
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>

    <div className="toolbar-group toolbar-group-season">
  <label id="shop-season-label">{tr.seasonLabel}</label>

  <div
    className={`premium-category-select premium-filter-select ${
      seasonMenuOpen ? "open" : ""
    }`}
    onBlur={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) {
        setSeasonMenuOpen(false);
      }
    }}
  >
    <button
      type="button"
      className="premium-category-trigger premium-filter-trigger"
      aria-labelledby="shop-season-label"
      aria-expanded={seasonMenuOpen}
      aria-controls="shop-season-menu"
      onClick={() => {
        setCategoryMenuOpen(false);
        setSortMenuOpen(false);
        setSeasonMenuOpen((open) => !open);
      }}
    >
      <span className="premium-filter-trigger-copy">
        <span className="premium-filter-trigger-label">
          {tr.seasonLabel}
        </span>
        <span className="premium-filter-trigger-value">
          {selectedSeasonOption.label}
        </span>
      </span>

      <span className="premium-category-arrow" aria-hidden="true">
        ▾
      </span>
    </button>

    {seasonMenuOpen && (
      <div
        id="shop-season-menu"
        className="premium-category-menu premium-filter-menu"
        role="listbox"
        aria-labelledby="shop-season-label"
      >
        {seasonOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={season === option.value}
            className={`premium-category-option premium-filter-option ${
              season === option.value ? "active" : ""
            }`}
            onClick={() => {
              setSeason(option.value);
              setSeasonMenuOpen(false);
            }}
          >
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    )}
  </div>
</div>

    <div className="toolbar-group toolbar-group-sort">
  <label id="shop-sort-label">{tr.sortLabel}</label>

  <div
    className={`premium-category-select premium-filter-select ${
      sortMenuOpen ? "open" : ""
    }`}
    onBlur={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) {
        setSortMenuOpen(false);
      }
    }}
  >
    <button
      type="button"
      className="premium-category-trigger premium-filter-trigger"
      aria-labelledby="shop-sort-label"
      aria-expanded={sortMenuOpen}
      aria-controls="shop-sort-menu"
      onClick={() => {
        setCategoryMenuOpen(false);
        setSeasonMenuOpen(false);
        setSortMenuOpen((open) => !open);
      }}
    >
      <span className="premium-filter-trigger-copy">
        <span className="premium-filter-trigger-label">
          {tr.sortLabel}
        </span>
        <span className="premium-filter-trigger-value">
          {selectedSortOption.label}
        </span>
      </span>

      <span className="premium-category-arrow" aria-hidden="true">
        ▾
      </span>
    </button>

    {sortMenuOpen && (
      <div
        id="shop-sort-menu"
        className="premium-category-menu premium-filter-menu"
        role="listbox"
        aria-labelledby="shop-sort-label"
      >
        {sortOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={sortBy === option.value}
            className={`premium-category-option premium-filter-option ${
              sortBy === option.value ? "active" : ""
            }`}
            onClick={() => {
              setSortBy(option.value);
              setSortMenuOpen(false);
            }}
          >
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    )}
  </div>
</div>
  </div>
</div>

<div
  className="scent-mood-filter"
  aria-label={lang === "sr" ? "Mood filter" : "Scent mood filter"}
>
  <div className="scent-mood-filter-header scent-mood-filter-header-inline">
  <span>{lang === "sr" ? "Biraj po osećaju" : "Browse by mood"}</span>

  {scentMood !== "All" ? (
    <div className="scent-mood-inline-description">
      <strong>
       {selectedScentMood.label}
      </strong>

      <i aria-hidden="true">→</i>

      <span>
        {{
          clean:
            lang === "sr"
              ? "Čisti, svakodnevni mirisi sa laganim i urednim karakterom."
              : "Fresh everyday scents with a clean and effortless feel.",

          summer:
            lang === "sr"
              ? "Sveži potpisi koji najbolje rade na višim temperaturama."
              : "Fresh signatures that work best in high temperatures.",

          date:
            lang === "sr"
              ? "Topliji, privlačniji i zavodljiviji parfemi za večernje trenutke."
              : "Closer, warmer and more seductive signature scents.",

          rich:
            lang === "sr"
              ? "Dublji, slađi i intenzivniji mirisi sa jakim karakterom."
              : "Deeper, sweeter and more intense fragrances with strong presence.",

          soft:
            lang === "sr"
              ? "Elegantni i mekši mirisi koji ostavljaju sofisticiran utisak."
              : "Elegant softer scents with a refined luxury feeling.",

          signature:
            lang === "sr"
              ? "Mirisi koje ljudi pamte i povezuju sa tobom."
              : "Scents people remember after you leave the room.",
        }[scentMood]}
      </span>
    </div>
  ) : (
    <small>
      {lang === "sr"
        ? "Ne traži note. Traži trenutak."
        : "Don’t search notes. Find the moment."}
    </small>
  )}
</div>

  <div className="scent-mood-scroll" role="group" aria-label={lang === "sr" ? "Izbor osećaja" : "Scent mood options"}>
    {scentMoodOptions.map((option) => (
      <button
        key={option.value}
        type="button"
        className={`scent-mood-chip ${
          scentMood === option.value ? "active" : ""
        }`}
        aria-pressed={scentMood === option.value}
        onClick={() => setScentMood(option.value)}
      >
        <span className="scent-mood-icon" aria-hidden="true">
          {option.icon}
        </span>

        <span className="scent-mood-label">{option.label}</span>
      </button>
    ))}
  </div>
</div>

{(category !== "All" ||
  season !== "All" ||
  scentMood !== "All" ||
  searchTerm.trim() !== "") && (
  <div className="active-filters-bar active-filters-bar-compact">
    <div className="active-filters-left">
      {category !== "All" && (
        <button
          type="button"
          className="active-filter-chip active-filter-chip-remove"
          onClick={() => setCategory("All")}
          aria-label={
            lang === "sr"
              ? `Ukloni filter kategorije: ${getCategoryLabel(category)}`
              : `Remove category filter: ${getCategoryLabel(category)}`
          }
        >
          <span>{getCategoryLabel(category)}</span>
          <span className="active-filter-chip-x" aria-hidden="true">×</span>
        </button>
      )}

      {season !== "All" && (
        <button
          type="button"
          className="active-filter-chip active-filter-chip-remove"
          onClick={() => setSeason("All")}
          aria-label={
            lang === "sr"
              ? `Ukloni filter sezone: ${selectedSeasonOption.label}`
              : `Remove season filter: ${selectedSeasonOption.label}`
          }
        >
          <span>{selectedSeasonOption.label}</span>
          <span className="active-filter-chip-x" aria-hidden="true">×</span>
        </button>
      )}

      {scentMood !== "All" && (
        <button
          type="button"
          className="active-filter-chip active-filter-chip-remove"
          onClick={() => setScentMood("All")}
          aria-label={
            lang === "sr"
              ? `Ukloni mood filter: ${selectedScentMood.label}`
              : `Remove mood filter: ${selectedScentMood.label}`
          }
        >
          <span>{selectedScentMood.label}</span>
          <span className="active-filter-chip-x" aria-hidden="true">×</span>
        </button>
      )}

      {searchTerm.trim() !== "" && (
        <button
          type="button"
          className="active-filter-chip active-filter-chip-remove"
          onClick={() => setSearchTerm("")}
          aria-label={
            lang === "sr"
              ? `Ukloni pretragu: ${searchTerm.trim()}`
              : `Remove search: ${searchTerm.trim()}`
          }
        >
          <span>“{searchTerm.trim()}”</span>
          <span className="active-filter-chip-x" aria-hidden="true">×</span>
        </button>
      )}
    </div>

    <button
      type="button"
      className="clear-filters-button"
      onClick={() => {
        setCategory("All");
        setSeason("All");
        setScentMood("All");
        setSearchTerm("");
      }}
    >
      {lang === "sr" ? "Obriši sve" : "Clear all"}
    </button>
  </div>
)}

<div className="shop-pagination-row">
  <div className="shop-results-meta" aria-live="polite">
    <strong>{filteredProducts.length}</strong>
    <span>
      {lang === "sr" ? "parfema" : "fragrances"}
    </span>
  </div>

  {renderPagination("top")}

  <div
    className="products-per-page-buttons"
    aria-label={lang === "sr" ? "Broj proizvoda po strani" : "Products per page"}
  >
    <span>{lang === "sr" ? "Prikaži" : "Show"}</span>

    <div className="per-page-button-group">
      {PRODUCT_PAGE_SIZE_OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          className={`per-page-button ${
            productsPerPage === option ? "is-active" : ""
          }`}
          onClick={() => handleProductsPerPageChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  </div>
</div>

{heroCollectionTitle && (
  <div className="shop-collection-heading">
    <p className="section-kicker">
      {lang === "sr" ? "IZBOR SA HERO SLIKE" : "FEATURED HERO SELECTION"}
    </p>

    <h2>{heroCollectionTitle}</h2>
  </div>
)}

<div className="product-grid-anchor" ref={productGridRef}>
  <div className="product-grid">
  {paginatedProducts.length > 0 ? (
    paginatedProducts.map((product, index) => (
      <ProductCard
        key={product.id}
        product={product}
        wishlist={wishlist}
        toggleWishlist={toggleWishlist}
        sprayingWishlistId={sprayingWishlistId}
        responsiveShopImage
        analyticsListId="shop-grid"
        analyticsListName="Shop Grid"
        analyticsIndex={
          (currentPage - 1) *
            productsPerPage +
          index +
          1
        }
      />
    ))
  ) : (
    <div className="shop-empty-state" role="status">
      <strong>
        {lang === "sr"
          ? "Nema pronađenih parfema."
          : "No fragrances found."}
      </strong>

      <span>
        {lang === "sr"
          ? "Probaj drugi brend ili ukloni neki od aktivnih filtera."
          : "Try another brand or remove one of the active filters."}
      </span>

      <button
        type="button"
        className="clear-filters-button"
        onClick={() => {
          setCategory("All");
          setSeason("All");
          setScentMood("All");
          setSortBy("featured");
          setSearchTerm("");
          setCurrentPage(1);
        }}
      >
        {lang === "sr" ? "Obriši filtere" : "Clear filters"}
      </button>
    </div>
  )}
</div>
</div>

<div className="pagination-wrap">
  {renderPagination("bottom")}
</div>
</section>
</>
)}

{view !== "exhibition" && view !== "journal" && view !== "global-voices" && (
  <>
    <div className="section-divider"></div>

<footer className="site-footer">
  {view !== "global-voices" && <div className="footer-benefits">
    <div className="footer-benefit">
      <i className="fa-solid fa-spray-can-sparkles"></i>
      <strong>{lang === "sr" ? "Dekanti" : "Decants"}</strong>
      <span>2ml, 5ml, 10ml, 20ml</span>
    </div>

    <div className="footer-benefit">
      <i className="fa-solid fa-truck-fast"></i>
      <strong>{lang === "sr" ? "Dostava" : "Delivery"}</strong>
      <span>{lang === "sr" ? "Širom Crne Gore" : "Across Montenegro"}</span>
    </div>

    <div className="footer-benefit">
      <i className="fa-solid fa-gift"></i>
      <strong>{lang === "sr" ? "Besplatna dostava" : "Free shipping"}</strong>
      <span>{lang === "sr" ? `Preko ${FREE_SHIPPING_THRESHOLD}€` : `Over €${FREE_SHIPPING_THRESHOLD}`}</span>
    </div>

    <div className="footer-benefit">
      <i className="fa-solid fa-hand-holding-heart"></i>
      <strong>{lang === "sr" ? "Plaćanje" : "Payment"}</strong>
      <span>{lang === "sr" ? "Pouzećem" : "Cash on delivery"}</span>
    </div>
  </div>}

  <div className="site-footer-inner">
    <div className="footer-brand">
      <p className="footer-brand-text">
        {lang === "sr"
          ? "Kurirana selekcija designer, niche i Arabian parfema za one koji žele da probaju pre pune bočice."
          : "A curated selection of designer, niche and Arabian fragrances for those who want to try before committing to a full bottle."}
      </p>

      <div className="footer-brand-row">
        <div className="footer-logo">
          <img
            className="footer-logo-image"
            src="/playnice-header-logo.svg"
            alt="PlayNice Premium Fragrance House"
          />
        </div>

        <div className="social-links">
          <a href="https://www.instagram.com/playnice.me/" target="_blank" rel="noreferrer" aria-label="PlayNice Instagram">
            <i className="fa-brands fa-instagram"></i>
          </a>

          <a href="https://wa.me/382XXXXXXXXX" target="_blank" rel="noreferrer" aria-label="PlayNice WhatsApp">
            <i className="fa-brands fa-whatsapp"></i>
          </a>


        </div>
      </div>
    </div>

    <div className="footer-column">
      <h4>{lang === "sr" ? "Navigacija" : "Navigation"}</h4>

      <button
        type="button"
        className="footer-link"
        onClick={(event) => {
          event.currentTarget.blur();

          if (view === "home") {
            window.scrollTo({ top: 0, left: 0, behavior: "auto" });
            return;
          }

          goHome();
        }}
      >
        {lang === "sr" ? "Početna" : "Home"}
      </button>

      <button type="button" className="footer-link" onClick={goToShop}>
        Shop
      </button>

      <button type="button" className="footer-link" onClick={handleJournalOpen}>
        Le Journal
      </button>

      <button type="button" className="footer-link" onClick={() => setStoryOpen(true)}>
        {lang === "sr" ? "Naša priča" : "Our Story"}
      </button>
    </div>

    <div className="footer-column">
      <h4>{lang === "sr" ? "Servis" : "Service"}</h4>

      <button type="button" className="footer-link" onClick={() => setHowItWorksOpen(true)}>
        {lang === "sr" ? "Kako funkcioniše?" : "How it works"}
      </button>

      <button type="button" className="footer-link" onClick={() => setPrivateSelectionOpen(true)}>
        Private Selection
      </button>

      <button type="button" className="footer-link" onClick={() => setFaqOpen(true)}>
        FAQ
      </button>

    </div>

    <div className="footer-column footer-contact-column">
      <h4>{lang === "sr" ? "Kontakt" : "Contact"}</h4>

      <a href="mailto:info@playniceshop.me" className="footer-contact">
        info@playniceshop.me
      </a>

      <a href="https://www.instagram.com/playnice.me/" target="_blank" rel="noreferrer" className="footer-contact">
        @playnice.me
      </a>

      <button
        type="button"
        className="footer-link"
        onClick={() => {
          document.getElementById("delivery-returns")?.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });
        }}
      >
        {lang === "sr" ? "Dostava i povrat" : "Delivery & Returns"}
      </button>
    </div>
  </div>

  <div id="delivery-returns">
    <DeliveryReturnsMini surface="footer" />
  </div>

  <div className="footer-bottom">
    <p>
      © 2026 PlayNice.{" "}
      {lang === "sr" ? "Sva prava zadržana." : "All rights reserved."}
    </p>

    <div className="footer-bottom-links">
      <button
        type="button"
        className="footer-mini-link"
        onClick={() => {
          document.getElementById("delivery-returns")?.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });
        }}
      >
        {lang === "sr" ? "Dostava i povrat" : "Delivery & Returns"}
      </button>

      <a href="mailto:info@playniceshop.me" className="footer-mini-link">
        {lang === "sr" ? "Kontakt" : "Contact"}
      </a>
    </div>
  </div>
</footer>
</>
)}

        {discoveryBuilderOpen && (
  <div className="discovery-overlay" onClick={() => setDiscoveryBuilderOpen(false)}>
    <div
      className="discovery-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discovery-builder-title"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="discovery-close"
        onClick={() => setDiscoveryBuilderOpen(false)}
        aria-label={
          lang === "sr"
            ? "Zatvori Discovery Builder"
            : "Close Discovery Builder"
        }
      >
        ×
      </button>

      <div className="discovery-head">
  <div className="discovery-head-copy">
    <p className="section-kicker">
      {discoveryType === "arabian"
        ? "Arabian Discovery Set"
        : "Designer & Niche Discovery Set"}
    </p>

    <h2 id="discovery-builder-title">
      {lang === "sr" ? "Izaberi svojih pet" : "Choose your five"}
    </h2>

    <p className="discovery-head-text">
      {discoveryType === "arabian"
        ? lang === "sr"
          ? "Izaberi pet Arabian mirisa u 5ml formatu. Set se otključava kada izabereš svih pet."
          : "Choose five Arabian fragrances in 5ml. The set unlocks when all five are selected."
        : lang === "sr"
          ? "Izaberi pet designer ili niche mirisa u 2ml formatu. Set se otključava kada izabereš svih pet."
          : "Choose five designer or niche fragrances in 2ml. The set unlocks when all five are selected."}
    </p>
  </div>

  <div
    className="discovery-progress"
    aria-label="Discovery Set progress"
  >
    {Array.from({ length: DISCOVERY_REQUIRED_COUNT }).map((_, index) => (
      <span
        key={index}
        className={`discovery-progress-dot ${
          index < discoverySelected.length ? "active" : ""
        }`}
      />
    ))}
  </div>
</div>

      <div className="discovery-grid">
        {discoveryProducts.map((product) => {
          const selected = discoverySelected.some((item) => item.id === product.id);

          return (
            <button
              key={product.id}
              type="button"
              className={`discovery-product ${selected ? "selected" : ""}`}
              onClick={() => toggleDiscoveryProduct(product)}
            >
              {selected && (
                <span className="discovery-selected-badge">
                  ✓ {lang === "sr" ? "Izabrano" : "Selected"}
                </span>
              )}

              <img src={product.image} alt={product.name} />

              <span>{product.shortName || product.name}</span>

              <small>
                {product.sizes[activeDiscoveryConfig.size]}€ /{" "}
                {activeDiscoveryConfig.size}
              </small>
            </button>
          );
        })}
      </div>

      <div className="discovery-bar">
        <div className="discovery-bar-copy">
          <strong>
            {discoverySelected.length === DISCOVERY_REQUIRED_COUNT
              ? lang === "sr"
                ? "Discovery Set otključan"
                : "Discovery Set unlocked"
              : lang === "sr"
                ? `${discoverySelected.length}/${DISCOVERY_REQUIRED_COUNT} izabrano`
                : `${discoverySelected.length}/${DISCOVERY_REQUIRED_COUNT} selected`}
          </strong>

          <span>
            {discoverySelected.length === DISCOVERY_REQUIRED_COUNT
              ? `${discoveryBundlePrice}€ · ${
                  lang === "sr"
                    ? `ušteda ${discoverySavings}€`
                    : `save ${discoverySavings}€`
                }`
              : lang === "sr"
                ? "Set cena, 10% popusta i bonus se otključavaju na petom mirisu."
                : "Bundle price, 10% off and bonus unlock with the fifth scent."}
          </span>

          {discoverySelected.length === DISCOVERY_REQUIRED_COUNT && (
            <div className="discovery-bonus-note">
              ✦ Complimentary surprise sample included
            </div>
          )}
        </div>

        <button
          type="button"
          className="gold-button discovery-add-button"
          disabled={discoverySelected.length !== DISCOVERY_REQUIRED_COUNT}
          onClick={addDiscoverySetToCart}
        >
          {lang === "sr" ? "Dodaj set" : "Add set"}
        </button>
      </div>
    </div>
  </div>
)}
  </main>

    <div
      className={`backdrop ${
        cartOpen ||
        checkoutOpen ||
        (!isMobileProductPageActive && selectedProduct) ||
        storyOpen ||
        howItWorksOpen ||
        faqOpen ||
        manifestoOpen ||
        privateSelectionOpen
          ? "show"
          : ""
      }`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    />

      <aside
        className={`story-drawer ${storyOpen ? "open panel-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-drawer-title"
      >
        <div className="story-drawer-header panel-anim panel-anim-1">
          <div>
            <p className="section-kicker">
              {lang === "sr" ? "NAŠA PRIČA" : "OUR STORY"}
            </p>

            <h3 id="story-drawer-title">
              {lang === "sr"
                ? "Stvoreno da se pamti."
                : "Curated to be remembered."}
            </h3>
          </div>

          <button
            className="close-button"
            type="button"
            onClick={() => setStoryOpen(false)}
            aria-label={
              lang === "sr" ? "Zatvori Story panel" : "Close story panel"
            }
          >
            ×
          </button>
        </div>

        <div className="story-drawer-body">
          <p className="story-drawer-lead panel-anim panel-anim-2">
            {lang === "sr"
              ? "PlayNice je nastao za ljude koji žele više od nasumične bočice na polici. Biramo dizajnerske, niche i arapske parfeme sa jednom jasnom idejom — probaj pre kupovine."
              : "PlayNice was created for people who want more than a random bottle on a shelf. We curate designer, niche, and Arabian fragrances with one simple idea in mind — try before you buy."}
          </p>

          <p className="panel-anim panel-anim-3">
            {lang === "sr"
              ? "Parfem ne treba birati na brzinu. Treba ga nositi, osetiti i zapamtiti. Zato PlayNice nudi ličniji način otkrivanja mirisa kroz pažljivo odabrane dekante i limitirane dropove."
              : "A fragrance should not be chosen in a rush. It should be worn, felt, and remembered. That is why PlayNice offers a more personal way to discover scent through carefully selected decants and limited drops."}
          </p>

          <p className="panel-anim panel-anim-4">
            {lang === "sr"
              ? "Ovde nije poenta prodati sve. Poenta je odabrati ono što zaista zaslužuje pažnju."
              : "This is not about selling everything. It is about selecting what deserves attention."}
          </p>

          <div className="story-drawer-points panel-anim panel-anim-5">
            <div className="panel-item-anim panel-item-1">
              {lang === "sr"
                ? "Dizajnerski, niche, i arapski izbor"
                : "Designer, niche, and Arabian curation"}
            </div>
            <div className="panel-item-anim panel-item-2">
              {lang === "sr"
                ? "Premium dekanti pre pune bočice"
                : "Premium decants before full bottles"}
            </div>
            <div className="panel-item-anim panel-item-3">
              {lang === "sr"
                ? "Limitirani dropovi i boutique pristup"
                : "Limited drops with boutique logic"}
            </div>
          </div>

          <div className="story-drawer-footer panel-anim panel-anim-6">
            <span className="story-drawer-signature" aria-label="PlayNice Premium Fragrance House">
              <img
                className="story-drawer-signature-logo"
                src="/playnice-header-logo.svg"
                alt=""
                aria-hidden="true"
              />
            </span>

            <button
              className="gold-button small"
              type="button"
              onClick={() => {
                setStoryOpen(false);
                goToShop();
              }}
            >
              {lang === "sr" ? "Istraži kolekciju" : "Explore collection"}
            </button>
          </div>
        </div>
      </aside>

      <aside
        className={`story-drawer faq-drawer ${faqOpen ? "open panel-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="faq-drawer-title"
      >
  <div className="story-drawer-header panel-anim panel-anim-1">
    <div>
      <p className="section-kicker">
        {lang === "sr" ? "FAQ" : "FAQ"}
      </p>

      <h3 id="faq-drawer-title">
        {lang === "sr"
          ? "Sve što treba da znaš pre prve porudžbine."
          : "Everything to know before your first order."}
      </h3>
    </div>

    <button
      className="close-button"
      type="button"
      onClick={() => {
        setFaqOpen(false);
        setOpenFaqIndex(null);
      }}
      aria-label={lang === "sr" ? "Zatvori FAQ panel" : "Close FAQ panel"}
    >
      ×
    </button>
  </div>

  <div className="story-drawer-body faq-drawer-body">
    {[
      {
        q: lang === "sr" ? "Da li su parfemi originalni?" : "Are the perfumes authentic?",
        a: lang === "sr"
          ? "Da. Svi parfemi u PlayNice kolekciji su originalni, a dekanti se pune iz originalnih bočica."
          : "Yes. All fragrances in the PlayNice collection are authentic, and decants are filled from original bottles."
      },
      {
        q: lang === "sr" ? "Šta je dekant?" : "What is a decant?",
        a: lang === "sr"
          ? "Dekant je manja količina originalnog parfema pretočena u kvalitetnu atomizer bočicu. Dobijaš isti miris, bez kupovine cele bočice."
          : "A decant is a smaller amount of original perfume transferred into a quality atomizer bottle."
      },
      {
        q: lang === "sr" ? "Koliko dugo traje 5ml?" : "How long does 5ml last?",
        a: lang === "sr"
          ? "U proseku oko 60–80 prskanja, zavisno od atomizera i načina korišćenja."
          : "On average, around 60–80 sprays, depending on the atomizer and how you use it."
      },
      {
        q: lang === "sr" ? "Koju veličinu da izaberem?" : "Which size should I choose?",
        a: lang === "sr"
          ? "2ml je za prvo upoznavanje, 5ml za nekoliko dana testiranja, 10ml za redovno nošenje, a 20ml za parfeme koje već voliš."
          : "2ml is for a first impression, 5ml for testing, 10ml for regular wear, and 20ml for fragrances you already love."
      },
      {
        q: lang === "sr" ? "Da li dostavljate širom Crne Gore?" : "Do you deliver across Montenegro?",
        a: lang === "sr"
          ? "Da. Dostava je dostupna širom Crne Gore."
          : "Yes. Delivery is available across Montenegro."
      },
      {
        q: lang === "sr" ? "Kako se plaća?" : "How do I pay?",
        a: lang === "sr"
          ? "Plaćanje se vrši pouzećem prilikom preuzimanja pošiljke."
          : "Payment is made by cash on delivery when the package arrives."
      },
      {
        q: lang === "sr" ? "Da li mogu da vratim parfem?" : "Can I return a perfume?",
        a: lang === "sr"
          ? "Zbog higijenskih razloga otvoreni dekanti i parfemi se ne vraćaju. Ako pošiljka stigne oštećena ili dođe do greške, kontaktiraj nas i pronaći ćemo rešenje."
          : "For hygiene reasons, opened decants and perfumes cannot be returned. If the package arrives damaged or there is an error, contact us and we will find a solution."
      },
      {
        q: lang === "sr" ? "Zašto PlayNice?" : "Why PlayNice?",
        a: lang === "sr"
          ? "Zato što verujemo da parfem treba prvo doživeti, a tek onda kupiti. PlayNice ti omogućava da pronađeš svoj sledeći potpis bez rizika kupovine pune bočice."
          : "Because we believe a fragrance should be experienced before it is bought. PlayNice helps you find your next signature without the risk of buying a full bottle first."
      }
    ].map((item, index) => {
      const isOpen = openFaqIndex === index;

      return (
        <div className={`faq-item ${isOpen ? "open" : ""}`} key={item.q}>
          <button
            type="button"
            className="faq-question"
            onClick={() => setOpenFaqIndex(isOpen ? null : index)}
          >
            <span>✦ {item.q}</span>
            <strong>{isOpen ? "−" : "+"}</strong>
          </button>

          <div className="faq-answer">
            <p>{item.a}</p>
          </div>
        </div>
      );
    })}
  </div>
</aside>

<aside
  className={`story-drawer manifesto-drawer ${manifestoOpen ? "open panel-open" : ""}`}
  role="dialog"
  aria-modal="true"
  aria-labelledby="manifesto-drawer-title"
>
  {activeManifesto && HERO_MANIFESTOS[activeManifesto] && (
    <>
      <div className="story-drawer-header panel-anim panel-anim-1">
        <div>
          <p className="section-kicker">
            {HERO_MANIFESTOS[activeManifesto].kicker}
          </p>

          <h3 id="manifesto-drawer-title">
            {HERO_MANIFESTOS[activeManifesto].title}
          </h3>
        </div>

        <button
          className="close-button"
          type="button"
          onClick={() => {
            setManifestoOpen(false);
            setActiveManifesto(null);
          }}
          aria-label={lang === "sr" ? "Zatvori PlayNice prozor" : "Close PlayNice window"}
        >
          ×
        </button>
      </div>

      <div className="story-drawer-body manifesto-drawer-body">
        {HERO_MANIFESTOS[activeManifesto].body.map((paragraph, index) => (
          <p
            key={paragraph}
            className={`manifesto-line manifesto-line-${index + 1}`}
          >
            {paragraph}
          </p>
        ))}

        <div className="story-drawer-footer manifesto-drawer-footer">
          <span className="story-drawer-signature" aria-label="PlayNice Premium Fragrance House">
            <img
              className="story-drawer-signature-logo"
              src="/playnice-header-logo.svg"
              alt=""
              aria-hidden="true"
            />
          </span>

          <button
            className="gold-button small"
            type="button"
            onClick={() => {
  const action = HERO_MANIFESTOS[activeManifesto].action;

  setManifestoOpen(false);
  setActiveManifesto(null);

  if (action === "discovery") {
    openDiscoveryBuilder("designerNiche");
    return;
  }

  if (action === "shop") {
    goToShop();
  }
}}
          >
            {HERO_MANIFESTOS[activeManifesto].cta}
          </button>
        </div>
      </div>
    </>
  )}
</aside>

      <aside
        className={`how-it-works-drawer ${howItWorksOpen ? "open panel-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="how-it-works-drawer-title"
      >
  <div className="how-it-works-drawer-header panel-anim panel-anim-1">
    <div>
      <p className="section-kicker">HOW IT WORKS</p>
      <h3 id="how-it-works-drawer-title">
        {lang === "sr"
          ? "Šta su dekanti i zašto imaju smisla?"
          : "What decants are and why they matter?"}
      </h3>
    </div>

    <button
      className="close-button"
      type="button"
      onClick={() => setHowItWorksOpen(false)}
      aria-label={lang === "sr" ? "Zatvori prozor" : "Close panel"}
    >
      ×
    </button>
  </div>

  <div className="how-it-works-drawer-body">
    <p className="how-it-works-drawer-lead panel-anim panel-anim-2">
      {lang === "sr"
        ? "Dekanti su manja, pažljivo presuta pakovanja originalnih parfema. Namenjeni su onima koji žele da miris prvo dožive na svojoj koži, u svom ritmu, pre nego što se odluče za punu bočicu. Hiljade kupaca upravo tako donosi sigurnu odluku."
        : "Decants are smaller, carefully transferred portions of original fragrances. They are designed for those who want to experience a scent on their own skin, in their own rhythm, before committing to a full bottle. Thousands of customers make confident decisions this way."}
    </p>

    <div className="how-it-works-drawer-grid">
      <div className="how-it-works-drawer-card panel-item-anim panel-item-1">
        <h4>{lang === "sr" ? "Manji rizik" : "Lower risk"}</h4>
        <p>
          {lang === "sr"
            ? "Ne kupuješ naslepo. Prvo probaš, pa tek onda odlučuješ da li miris zaista vredi pune bočice."
            : "You do not buy blindly. You test first, then decide whether the fragrance deserves a full bottle."}
        </p>
      </div>

      <div className="how-it-works-drawer-card panel-item-anim panel-item-2">
        <h4>{lang === "sr" ? "Pametniji trošak" : "Smarter spending"}</h4>
        <p>
          {lang === "sr"
            ? "Umesto jedne skupe greške, možeš probati više parfema i pronaći ono što ti stvarno odgovara."
            : "Instead of making one expensive mistake, you can test several fragrances and find what truly fits you."}
        </p>
      </div>

      <div className="how-it-works-drawer-card panel-item-anim panel-item-3">
        <h4>{lang === "sr" ? "Više izbora" : "More variety"}</h4>
        <p>
          {lang === "sr"
            ? "Dekanti ti omogućuju da rotiraš više mirisa za različite prilike, godišnja doba i raspoloženja."
            : "Decants let you build a rotation for different occasions, seasons, and moods."}
        </p>
      </div>

      <div className="how-it-works-drawer-card panel-item-anim panel-item-4">
        <h4>{lang === "sr" ? "Originalni parfemi" : "Original fragrances"}</h4>
        <p>
          {lang === "sr"
            ? "Poenta nije u zameni za bočicu, već u tome da originalan parfem doživiš na pametniji i pristupačniji način."
            : "The point is not to replace the bottle, but to experience the original fragrance in a smarter and more accessible way."}
        </p>
      </div>
    </div>

    <div className="how-it-works-drawer-footer panel-anim panel-anim-4">
      <span className="story-drawer-text-signature">Remember. PlayNice.</span>

      <button
        className="gold-button small"
        type="button"
        onClick={() => {
          setHowItWorksOpen(false);
          goToShop();
        }}
      >
        {lang === "sr" ? "Istraži kolekciju" : "Explore collection"}
      </button>
    </div>
  </div>
</aside>

      <aside
        className={`private-selection-drawer ${
          privateSelectionOpen ? "open panel-open" : ""
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="private-selection-title"
      >
        <div className="private-selection-header panel-anim panel-anim-1">
          <div>
            <p className="section-kicker">
              {lang === "sr" ? "PRIVATE SELECTION" : "PRIVATE SELECTION"}
            </p>
            <h3 id="private-selection-title">
              {lang === "sr" ? "Tvoja selekcija" : "Your Private Selection"}
              {privateSelectionProducts.length > 0 && (
                <span className="private-selection-header-count">
                  {" · "}{privateSelectionProducts.length}
                </span>
              )}
            </h3>
          </div>

          <button
            className="close-button"
            type="button"
            onClick={() => setPrivateSelectionOpen(false)}
            aria-label={
              lang === "sr"
                ? "Zatvori Private Selection"
                : "Close Private Selection"
            }
          >
            ×
          </button>
        </div>

        {privateSelectionProducts.length === 0 ? (
          <div className="private-selection-empty panel-anim panel-anim-2">
            <p>
              {lang === "sr"
                ? "Još niste sačuvali nijedan parfem."
                : "You have not saved any fragrances yet."}
            </p>

            <span className="private-selection-empty-sub panel-anim panel-anim-3">
              {lang === "sr"
                ? "Klikni srce na kartici i sačuvaj favorite za kasnije."
                : "Tap the heart on a product card to save your favorites for later."}
            </span>

            <button
              className="gold-button small panel-anim panel-anim-4"
              type="button"
              onClick={() => {
                setPrivateSelectionOpen(false);
                goToShop();
              }}
            >
              {lang === "sr" ? "Istraži kolekciju" : "Explore collection"}
            </button>
          </div>
        ) : (
          <>
            <div className="private-selection-items">
              {privateSelectionProducts.map((product, index) => {
                const minPrice = getMinPrice(product);
                const copy = getProductCopy(product, lang);
                const analyticsListContext = {
                  listId: "private-selection",
                  listName: "Private Selection",
                  index: index + 1,
                };

                const openPrivateSelectionProduct = () => {
                  trackProductSelection({
                    product,
                    ...analyticsListContext,
                  });

                  setPrivateSelectionOpen(false);

                  openProductModal(product, {
                    analyticsListContext,
                  });
                };

                return (
                  <div
                    className={`private-selection-item panel-item-anim panel-item-${Math.min(
                      index + 1,
                      6
                    )}`}
                    key={product.id}
                  >
                    <button
                      type="button"
                      className="private-selection-item-media"
                      onClick={openPrivateSelectionProduct}
                      aria-label={product.name}
                    >
                      <img
                        src={product.image || "/placeholder.png"}
                        alt={product.name}
                        className="private-selection-item-image"
                      />
                    </button>

                    <div className="private-selection-item-info">
                      <span className="private-selection-item-category">
                        {getCategoryLabel(product.category)}
                      </span>

                      <h4>{product.name}</h4>

                      <p>{copy.card}</p>

                      <div className="private-selection-item-bottom">
                        <span className="private-selection-item-price">
                          <span>{tr.from}</span> €{minPrice}
                        </span>

                        <div className="private-selection-item-actions">
                          <button
                            type="button"
                            className="private-selection-link"
                            onClick={openPrivateSelectionProduct}
                          >
                            {lang === "sr" ? "Otvori" : "Open"}
                          </button>

                          <button
                            type="button"
                            className="private-selection-remove"
                            onClick={() => removeFromPrivateSelection(product.id)}
                          >
                            {lang === "sr" ? "Ukloni" : "Remove"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="private-selection-footer panel-anim panel-anim-3">
              <span className="story-drawer-text-signature">Remember. PlayNice.</span>

              <button
                className="gold-button small"
                type="button"
                onClick={() => {
                  setPrivateSelectionOpen(false);
                  goToShop();
                }}
              >
                {lang === "sr" ? "Dodaj još" : "Discover more"}
              </button>
            </div>
          </>
        )}
      </aside>

      <aside
        className={`cart-drawer ${cartOpen ? "open panel-open" : ""} ${
          cart.length === 0 ? "is-empty" : "has-items"
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
  <div className="cart-drawer-header panel-anim panel-anim-1">
    <div>
  <p className="section-kicker">{tr.yourCart}</p>
    <h3 id="cart-drawer-title">
      {tr.selectedItems}
      <span className="cart-selected-count"> · {cart.length}</span>
    </h3>
  </div>

    <button
      className="close-button"
      type="button"
      onClick={() => setCartOpen(false)}
      aria-label={lang === "sr" ? "Zatvori korpu" : "Close cart"}
    >
      ×
    </button>
  </div>

  {cart.length === 0 ? (
    <div className="cart-empty panel-anim panel-anim-2">
      <p>{tr.cartEmpty}</p>

      <button
        className="gold-button small panel-anim panel-anim-3"
        type="button"
        onClick={() => {
          setCartOpen(false);
          goToShop();
        }}
      >
        {tr.goToShop}
      </button>
    </div>
  ) : (
    <>
      <div className="cart-scroll-area panel-anim panel-anim-2">
        <div className="cart-items">
          {cart.map((item, index) => {
            const displayName = item.name;
            const catalogProduct =
              products.find(
                (product) =>
                  String(product.id) ===
                  String(item.id)
              );

            const openCartProduct = () => {
              if (!catalogProduct) return;

              setCartOpen(false);

              openProductModal(
                catalogProduct,
                {
                  preferredSize:
                    catalogProduct.sizes?.[
                      item.size
                    ] != null
                      ? item.size
                      : "",
                  changeView: false,
                }
              );
            };

            return (
              <div
                className={`cart-item panel-item-anim panel-item-${Math.min(
                  index + 1,
                  6
                )}`}
                key={item.key}
              >
                {catalogProduct ? (
                  <button
                    type="button"
                    className="cart-item-main cart-item-main-link"
                    onClick={openCartProduct}
                    aria-label={`${displayName} — ${lang === "sr" ? "otvori proizvod" : "open product"}`}
                  >
                    <div className="cart-item-thumb">
                      {item.image ? (
                        <img src={item.image} alt="" />
                      ) : (
                        <span aria-hidden="true">
                          {displayName?.charAt(0)}
                        </span>
                      )}
                    </div>

                    <div className="cart-item-info">
                      <h4>{displayName}</h4>

                      <p className="cart-item-meta">
                        {item.size} · {formatPrice(item.price)}
                      </p>
                    </div>
                  </button>
                ) : (
                  <div className="cart-item-main">
                    <div className="cart-item-thumb">
                      {item.image ? (
                        <img src={item.image} alt="" />
                      ) : (
                        <span aria-hidden="true">
                          {displayName?.charAt(0)}
                        </span>
                      )}
                    </div>

                    <div className="cart-item-info">
                      <h4>{displayName}</h4>

                      <p className="cart-item-meta">
                        {item.size} · {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>
                )}

                <div className="cart-item-actions">
                  <div className="qty-control">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, -1)}
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, 1)}
                      disabled={!canAddDecant(
                        products.find((candidate) => candidate.id === item.id), item.size
                      )}
                      title={!canAddDecant(products.find((candidate) => candidate.id === item.id), item.size)
                        ? (lang === "sr" ? "Dostignuta je maksimalna količina za ovaj parfem." : "Maximum quantity reached for this fragrance.")
                        : (lang === "sr" ? "Dodaj još jedan dekant" : "Add one more decant")}
                      aria-label={lang === "sr" ? "Povećaj količinu" : "Increase quantity"}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="remove-link"
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                  >
                    {tr.remove}
                  </button>
                </div>
                {isAtStockLimit(products.find((candidate) => candidate.id === item.id), item.size) && (
                  <p className="inventory-limit-message inventory-limit-message--cart" role="status">
                    {lang === "sr" ? "Dostignuta je maksimalna količina za ovaj parfem. Možete nastaviti kupovinu sa već dodatom količinom." : "Maximum quantity reached for this fragrance. You can continue shopping with the quantity already added."}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="cart-summary">
          <div className="cart-total-row">
            <span>{tr.subtotal}</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <div className="cart-total-row">
            <span>{tr.shipping}</span>
            <strong>
              {shipping === 0 && cart.length > 0
                ? "FREE"
                : formatPrice(shipping)}
            </strong>
          </div>

          {subtotal < FREE_SHIPPING_THRESHOLD && (
            <div className="shipping-progress-card cart-shipping-note shipping-note-locked">
              <div className="shipping-note">
                {lang === "sr"
                  ? `Još ${formatPrice(
                      amountLeftForFreeShipping
                    )} do besplatne dostave`
                  : `${formatPrice(
                      amountLeftForFreeShipping
                    )} away from free shipping`}
              </div>

              <div className="shipping-progress-bar">
                <div
                  className="shipping-progress-fill"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="cart-trust-block">
            <div className="cart-trust-item">
              <span>✔</span>
              <span>
                {lang === "sr" ? "Plaćanje pouzećem" : "Cash on delivery"}
              </span>
            </div>

            <div className="cart-trust-item">
              <span>✔</span>
              <span>
                {lang === "sr"
                  ? "Dostava za 1–2 radna dana"
                  : "Delivery in 1–2 working days"}
              </span>
            </div>

            <div className="cart-trust-item">
              <span>✔</span>
              <span>
                {lang === "sr" ? "Širom Crne Gore" : "Across Montenegro"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="cart-fixed-footer panel-anim panel-anim-6">
        <div className="cart-total-row cart-grand-total">
          <span>{tr.total}</span>
          <strong>{formatPrice(total)}</strong>
        </div>

        <div
          className={`cart-footer-shipping-status ${
            shipping === 0 ? "is-unlocked" : ""
          }`}
        >
          {shipping === 0
            ? lang === "sr"
              ? "✓ Besplatna dostava otključana"
              : "✓ Free delivery unlocked"
            : lang === "sr"
            ? `Uključuje ${formatPrice(shipping)} dostavu`
            : `Includes ${formatPrice(shipping)} delivery`}
        </div>

        <button
          className="gold-button checkout-button cart-checkout-button"
          type="button"
          onClick={openCheckout}
        >
          {lang === "sr"
            ? "Dalje do podataka za dostavu"
            : "Continue to delivery details"}
        </button>

        <div className="cart-safe-note">
          {lang === "sr"
            ? "Bez online plaćanja — plaćate tek pri preuzimanju"
            : "No online payment — you pay only on delivery"}
        </div>
      </div>
    </>
  )}
</aside>

      <div
        className={`checkout-modal ${checkoutOpen ? "open panel-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
      >
  <div className="checkout-header panel-anim panel-anim-1">
    <div>
      <p className="section-kicker">{tr.checkoutKicker}</p>
      <h3 id="checkout-modal-title">{tr.checkoutTitle}</h3>
      <p className="checkout-subnote">
        {lang === "sr"
          ? "Plaćanje pouzećem — potvrda narudžbine i detalji stižu na email."
          : "Cash on delivery — order confirmation and details will be sent by email."}
      </p>
    </div>
    <button
      className="close-button"
      type="button"
      onClick={() => {
        if (isSubmittingOrder) return;
        setCheckoutOpen(false);
      }}
      disabled={isSubmittingOrder}
      aria-label={lang === "sr" ? "Zatvori prozor" : "Close modal"}
    >
      ×
    </button>
  </div>

  <div className="checkout-grid">
    <div className="checkout-form panel-anim panel-anim-2">
      <div className="form-row two panel-item-anim panel-item-1">
        <label className="visually-hidden" htmlFor="checkout-first-name">
          {tr.firstName}
        </label>
        <input
          id="checkout-first-name"
          name="firstName"
          autoComplete="given-name"
          maxLength={80}
          placeholder={tr.firstName}
          value={checkoutForm.firstName}
          onChange={handleCheckoutInput}
        />
        <label className="visually-hidden" htmlFor="checkout-last-name">
          {tr.lastName}
        </label>
        <input
          id="checkout-last-name"
          name="lastName"
          autoComplete="family-name"
          maxLength={80}
          placeholder={tr.lastName}
          value={checkoutForm.lastName}
          onChange={handleCheckoutInput}
        />
      </div>

      <div className="form-row two panel-item-anim panel-item-2">
        <label className="visually-hidden" htmlFor="checkout-email">
          {tr.email}
        </label>
        <div className="checkout-email-field">
          <input
            id="checkout-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder={tr.email}
            value={checkoutForm.email}
            onChange={handleCheckoutInput}
            onBlur={() => setCheckoutEmailTouched(true)}
            aria-invalid={checkoutEmailInvalid}
            aria-describedby={checkoutEmailInvalid ? "checkout-email-error" : undefined}
          />
          {checkoutEmailInvalid && (
            <span id="checkout-email-error" className="checkout-email-error" role="alert">
              {lang === "sr"
                ? "Email adresa nije ispravnog formata. Proverite unos."
                : "The email address format is invalid. Please check it."}
            </span>
          )}
        </div>
        <label className="visually-hidden" htmlFor="checkout-phone">
          {tr.phone}
        </label>
        <input
          id="checkout-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={40}
          placeholder={tr.phone}
          value={checkoutForm.phone}
          onChange={handleCheckoutInput}
        />
      </div>

      <div className="form-row two panel-item-anim panel-item-3">
      <label className="visually-hidden" htmlFor="checkout-country">
        {lang === "sr" ? "Zemlja dostave" : "Delivery country"}
      </label>
      <select
        id="checkout-country"
        name="country"
        value={checkoutForm.country}
        onChange={handleCheckoutInput}
      >
    {checkoutCountryOptions.map((country) => (
      <option key={country.value} value={country.value}>
        {lang === "sr" ? country.sr : country.en}
      </option>
    ))}
  </select>

  <label className="visually-hidden" htmlFor="checkout-city">
    {tr.city}
  </label>
  <input
    id="checkout-city"
    name="city"
    autoComplete="address-level2"
    maxLength={100}
    placeholder={tr.city}
    value={checkoutForm.city}
    onChange={handleCheckoutInput}
  />
</div>

{checkoutForm.country === "OTHER" && (
  <div className="form-row panel-item-anim panel-item-3">
    <label className="visually-hidden" htmlFor="checkout-other-country">
      {lang === "sr" ? "Naziv zemlje" : "Country name"}
    </label>

    <input
      id="checkout-other-country"
      name="otherCountry"
      maxLength={100}
      placeholder={
        lang === "sr"
          ? "Unesite zemlju dostave"
          : "Enter delivery country"
      }
      value={checkoutForm.otherCountry || ""}
      onChange={handleCheckoutInput}
    />
  </div>
)}

<div className="form-row panel-item-anim panel-item-4">
  <label className="visually-hidden" htmlFor="checkout-address">
    {tr.address}
  </label>
  <input
    id="checkout-address"
    name="address"
    autoComplete="street-address"
    maxLength={200}
    placeholder={tr.address}
    value={checkoutForm.address}
    onChange={handleCheckoutInput}
  />
</div>

{isInternationalEnquiry && (
  <div className="checkout-international-note panel-item-anim panel-item-5">
    <strong>
      {lang === "sr"
        ? "Dostava van Crne Gore nije automatski dostupna."
        : "Delivery outside Montenegro is not automatically available."}
    </strong>
    <span>
      {lang === "sr"
        ? " Pošaljite upit — proverićemo da li je dostava moguća za vašu zemlju i javiti vam se."
        : " Send an enquiry — we’ll check whether delivery is possible for your country and get back to you."}
    </span>
  </div>
)}

      <div className="form-row panel-item-anim panel-item-4">
        <label className="visually-hidden" htmlFor="checkout-note">
          {tr.note}
        </label>
        <textarea
          id="checkout-note"
          name="note"
          maxLength={500}
          placeholder={tr.note}
          rows="4"
          value={checkoutForm.note}
          onChange={handleCheckoutInput}
        />
      </div>

      <div className="checkout-trust panel-item-anim panel-item-6">
        <div className="checkout-trust-item">
          <span>✔</span>
          <span>
            {lang === "sr"
              ? "Plaćanje pouzećem — plaćate tek kada pošiljka stigne"
              : "Cash on delivery — you pay only when your order arrives"}
          </span>
        </div>
        <div className="checkout-trust-item">
          <span>✔</span>
          <span>
            {lang === "sr"
              ? "Potvrda narudžbine i svi detalji stižu na email"
              : "Order confirmation and all details will be sent by email"}
          </span>
        </div>
        <div className="checkout-trust-item">
          <span>✔</span>
          <span>
            {lang === "sr"
              ? "100% original parfemi i premium dekanti"
              : "100% original fragrances and premium decants"}
          </span>
        </div>
        <div className="checkout-trust-item">
          <span>✔</span>
          <span>
            {isMontenegroOrder
              ? lang === "sr"
                ? "Dostava širom Crne Gore"
                : "Delivery across Montenegro"
              : lang === "sr"
              ? "Za dostavu van Crne Gore šaljete upit — bez automatske porudžbine"
              : "For delivery outside Montenegro, you send an enquiry — not an automatic order"}
          </span>
        </div>
      </div>

      {orderSuccessMessage && (
        <div className="order-success-message panel-item-anim panel-item-7">
          <img
            className="order-success-logo"
            src="/playnice-header-logo.svg"
            alt=""
            aria-hidden="true"
          />
          <span>{orderSuccessMessage}</span>
        </div>
      )}

      <button
  className="gold-button submit-order-button panel-anim panel-anim-4"
  type="button"
  onClick={isMontenegroOrder ? handlePlaceOrder : handleInternationalEnquiry}
  disabled={isSubmittingOrder}
>
  {isSubmittingOrder
    ? tr.placingOrder
    : isMontenegroOrder
    ? lang === "sr"
      ? "Naruči — plaćanje pouzećem"
      : "Order — pay on delivery"
    : lang === "sr"
    ? "Pošalji upit za dostavu"
    : "Send delivery enquiry"}
      </button>

      <div className="checkout-safe-note panel-anim panel-anim-5">
        {isMontenegroOrder
          ? lang === "sr"
            ? "Bez online plaćanja — nakon narudžbine dobijate potvrdu i sve informacije na email."
            : "No online payment — after placing your order, you will receive confirmation and all details by email."
          : lang === "sr"
          ? "Ovo nije automatska porudžbina — šaljete upit za dostavu van Crne Gore."
          : "This is not an automatic order — you are sending a delivery enquiry outside Montenegro."}
      </div>
    </div>

    <div className="checkout-summary panel-anim panel-anim-3">
      <h4>{tr.orderSummary}</h4>

      {cart.length === 0 ? (
  <p className="checkout-empty panel-item-anim panel-item-1">
    {tr.noItemsCart}
  </p>
) : (
  <>

  <div className="checkout-summary-scroll">
  <div className="checkout-summary-items">
    {cart.map((item, index) => (
      <div
        className={`checkout-summary-item panel-item-anim panel-item-${Math.min(
          index + 1,
          6
        )}`}
        key={item.key}
      >
        <div>
          <strong>{item.name}</strong>
          <p>
            {item.size} × {item.quantity}
          </p>
        </div>

        <span>{formatPrice(item.price * item.quantity)}</span>
      </div>
    ))}
  </div>

  {isMontenegroOrder && (
    <div
      className={`shipping-progress-card checkout-shipping-note panel-anim panel-anim-4 ${
        subtotal >= FREE_SHIPPING_THRESHOLD
          ? "shipping-note-unlocked"
          : "shipping-note-locked"
      }`}
    >
      <div className="shipping-note">
        {subtotal >= FREE_SHIPPING_THRESHOLD
          ? `${tr.freeShippingUnlocked} ✓`
          : tr.freeShippingProgress.replace(
              "{{amount}}",
              formatPrice(amountLeftForFreeShipping)
            )}
      </div>

      <div className="shipping-progress-bar">
        <div
          className="shipping-progress-fill"
          style={{ width: `${freeShippingProgress}%` }}
        />
      </div>
    </div>
  )}

  {isInternationalEnquiry && (
    <div className="checkout-shipping-note international-shipping-note panel-anim panel-anim-4">
      {lang === "sr"
        ? "Dostava van Crne Gore se proverava posebno — poslaćemo vam odgovor sa mogućnostima i cenom."
        : "Delivery outside Montenegro is checked separately — we’ll reply with availability and shipping cost."}
    </div>
  )}
</div>

    <DeliveryReturnsMini surface="checkout" />

    <div className="checkout-totals panel-anim panel-anim-6">
  <div>
    <span>{isInternationalEnquiry ? (lang === "sr" ? "Proizvodi" : "Products") : tr.subtotal}</span>
    <strong>{formatPrice(subtotal)}</strong>
  </div>

  <div>
    <span>{tr.shipping}</span>
    <strong>
      {isInternationalEnquiry
        ? lang === "sr"
          ? "Po dogovoru"
          : "To be confirmed"
        : shipping === 0 && cart.length > 0
        ? "FREE"
        : formatPrice(shipping)}
    </strong>
  </div>

  <div className="grand-total">
    <span>{tr.total}</span>
    <strong>
      {isInternationalEnquiry
        ? lang === "sr"
          ? "Biće potvrđeno"
          : "To be confirmed"
        : formatPrice(total)}
    </strong>
  </div>
</div>
  </>
)}
    </div>
  </div>
</div>

      {catalogPreview && (
        <div className="catalog-modal-overlay" onClick={closeCatalogPreview}>
          <div
            className="catalog-modal"
            role="dialog"
            aria-modal="true"
            aria-label={lang === "sr" ? "Pregled kataloga" : "Catalog preview"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="catalog-modal-toolbar">
              <button
                className="catalog-modal-close"
                type="button"
                onClick={closeCatalogPreview}
                aria-label={
                  lang === "sr"
                    ? "Zatvori pregled kataloga"
                    : "Close catalog preview"
                }
              >
                ×
              </button>
            </div>

            <iframe
              src={catalogPreview}
              title="Catalog Preview"
              className="catalog-modal-frame"
            />

            <a
              href={catalogPreview}
              download
              className="catalog-modal-download"
            >
              {lang === "sr" ? "Preuzmi PDF" : "Download PDF"}
            </a>
          </div>
        </div>
      )}

      {miniCartPreview && (
  <div
    key={miniCartPreviewId}
    className="mini-cart-preview"
    role="status"
    aria-live="polite"
  >
    <div className="mini-cart-preview-orb-text">
  <svg viewBox="0 0 160 160" aria-hidden="true">
    <defs>
      <path
  id="miniCartTextTop"
  d="M20,80 A60,60 0 0,1 140,80"
  />

      <path
  id="miniCartTextBottom"
  d="M20,82 A60,60 0 0,0 140,82"
  />
    </defs>

    <text className="mini-cart-text-top">
      <textPath href="#miniCartTextTop" startOffset="50%" textAnchor="middle">
        {miniCartPreview.name}
      </textPath>
    </text>

    <text className="mini-cart-text-bottom">
      <textPath href="#miniCartTextBottom" startOffset="50%" textAnchor="middle">
        {lang === "sr" ? "Dodato" : "Added"} · {miniCartPreview.size} · {formatPrice(miniCartPreview.price)}
      </textPath>
    </text>
  </svg>
</div>

    <div className="mini-cart-preview-media">
      {miniCartPreview.image && (
        <img src={miniCartPreview.image} alt={miniCartPreview.name} />
      )}
    </div>

    <div className="mini-cart-preview-body">
      <span className="mini-cart-preview-kicker">
        {lang === "sr" ? "Dodato u korpu" : "Added to cart"}
      </span>

      <strong>{miniCartPreview.name}</strong>

      <span className="mini-cart-preview-mobile-meta">
        {miniCartPreview.size} · {formatPrice(miniCartPreview.price)}
      </span>
    </div>

    <div className={`mini-cart-preview-shipping${amountLeftForFreeShipping === 0 ? " is-unlocked" : ""}`}>
      <span className="mini-cart-preview-shipping-label">
        {amountLeftForFreeShipping === 0
          ? lang === "sr"
            ? "Besplatna dostava otključana"
            : "Free delivery unlocked"
          : lang === "sr"
            ? `Još ${formatPrice(amountLeftForFreeShipping)} do besplatne dostave`
            : `${formatPrice(amountLeftForFreeShipping)} to free delivery`}
      </span>
      <div className="mini-cart-preview-shipping-track" aria-hidden="true">
        <span
          className="mini-cart-preview-shipping-progress"
          style={{ width: `${freeShippingProgress}%` }}
        />
      </div>
    </div>

    <div className="mini-cart-preview-actions">
      <span className="mini-cart-preview-meta">
        {miniCartPreview.size} · {formatPrice(miniCartPreview.price)}
      </span>

      <button
        type="button"
        className="mini-cart-preview-cart"
        onClick={() => {
          clearTimeout(miniCartTimerRef.current);
          miniCartTimerRef.current = null;
          setMiniCartPreview(null);
          openCartOverlay();
        }}
      >
        <span>{lang === "sr" ? "Idi u korpu" : "Go to cart"}</span>
        <span className="mini-cart-preview-cart-circle">
          <CartIcon filled={cartCount > 0} />
        </span>
      </button>
    </div>
  </div>
)}

{shouldShowBackToTopButton({
  showBackToTop,
  sideRailBlocked,
  isMobileProductPageActive,
  hasBlockingOverlay,
}) && (
  <button
    type="button"
    className="back-to-top"
    onClick={smoothScrollToTop}
    aria-label={
      lang === "sr"
        ? "Povratak na vrh stranice"
        : "Back to top"
    }
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" />
    </svg>
  </button>
)}

      {showStickyCta && (
        <div className="sticky-cta-shell">
         <div className="sticky-cta-button">
      <SeasonalGreeting
        lang={lang}
        label={stickyCtaData.label}
        sublabel={stickyCtaData.sublabel}
        onClick={stickyCtaData.onClick}
        promotionAllowed={cartCount === 0 && !(wishlist.length > 0 && view === "shop")}
        promotionDestinationAvailable={SEASONAL_GREETING.action !== "openGlobalVoices" || gvNavigationEnabled}
        onPromotionClick={action => handleAnnouncementItemClick({ action })}
      />

      <button
        type="button"
        className={`sticky-cta-journal-link ${
        stickyCtaJournalHasNew ? "has-new" : ""
      }`}
        onClick={handleStickyCtaJournalClick}
        aria-label={lang === "sr" ? "Otvori Le Journal" : "Open Le Journal"}
      >
      <span className="sticky-cta-journal-action">
        {lang === "sr" ? "Pročitaj" : "Read"}
      </span>

      <span className="sticky-cta-journal-separator" aria-hidden="true">
        ·
      </span>

      <span className="sticky-cta-journal-name">
        Le Journal
      </span>

      <span className="sticky-cta-journal-arrow" aria-hidden="true">
        →
      </span>
      </button>
    </div>
  </div>
)}
    </div>
  );
}

export default App;