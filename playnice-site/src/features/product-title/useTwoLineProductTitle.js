import { useLayoutEffect, useMemo, useRef, useState } from "react";

const COMPACT_CONCENTRATIONS = [
  [/Extrait de Parfum/gi, "Extrait"],
  [/Eau de Parfum/gi, "EDP"],
  [/Eau de Toilette/gi, "EDT"],
  [/Eau de Cologne/gi, "EDC"],
];

const compactConcentration = (value = "") =>
  COMPACT_CONCENTRATIONS.reduce(
    (result, [pattern, replacement]) => result.replace(pattern, replacement),
    String(value)
  );

export const getProductTitleCandidates = (product) => {
  const fullName = String(product?.name || "").trim();
  const modalName = String(product?.modalName || "").trim();
  const compactName = compactConcentration(fullName);
  const shortName = String(product?.shortName || "").trim();

  return [fullName, modalName, compactName, shortName].filter(
    (candidate, index, candidates) =>
      candidate && candidates.indexOf(candidate) === index
  );
};

export const selectFittingTitle = (candidates, fits) => {
  const fallback = candidates[candidates.length - 1] || "";
  const longCandidates = candidates.length > 1 ? candidates.slice(0, -1) : candidates;
  // Prefer the normal typography before reducing the font.
  for (const scale of [1, 0.97, 0.94, 0.91, 0.88, 0.85]) {
    for (const name of longCandidates) {
      if (fits(name, scale)) return { name, scale };
    }
  }
  return { name: fallback, scale: 1 };
};

const countRenderedLines = (element) => {
  const range = document.createRange();
  range.selectNodeContents(element);

  const rects = Array.from(range.getClientRects()).filter(
    (rect) => rect.width > 0 && rect.height > 0
  );

  const lineTops = [];

  rects.forEach((rect) => {
    if (!lineTops.some((top) => Math.abs(top - rect.top) < 1)) {
      lineTops.push(rect.top);
    }
  });

  return lineTops.length;
};

export const useTwoLineProductTitle = (product) => {
  const productName = product?.name || "";
  const modalName = product?.modalName || "";
  const shortName = product?.shortName || "";
  const candidates = useMemo(
    () => getProductTitleCandidates({ name: productName, modalName, shortName }),
    [modalName, productName, shortName]
  );
  const fullName = candidates[0] || "";
  const [displayName, setDisplayName] = useState(fullName);
  const titleRef = useRef(null);
  const measureRef = useRef(null);

  useLayoutEffect(() => {
    const title = titleRef.current;
    const measure = measureRef.current;
    if (!title || !measure) return undefined;

    let disposed = false;
    let lastWidth = title.getBoundingClientRect().width;

    const updateDisplayName = () => {
      if (disposed || !measureRef.current) return;

      const probe = measureRef.current;
      const baseFontSize = parseFloat(window.getComputedStyle(title).fontSize);
      const visible = probe.nextElementSibling;
      if (!visible || !Number.isFinite(baseFontSize) || baseFontSize <= 0) return;

      const { name: nextName, scale } = selectFittingTitle(candidates, (candidate, factor) => {
        probe.style.fontSize = `${baseFontSize * factor}px`;
        probe.textContent = candidate;
        const renderedLines = countRenderedLines(probe);
        return renderedLines > 0 && renderedLines <= 2 &&
          probe.scrollWidth <= probe.clientWidth + 1;
      });

      probe.style.fontSize = "";
      probe.textContent = fullName;
      // Keep the h1 font and reserved two-line height unchanged.
      visible.style.fontSize = scale === 1 ? "" : `${scale * 100}%`;
      visible.style.lineHeight = "";
      setDisplayName((current) => (current === nextName ? current : nextName));
    };

    // useLayoutEffect resolves the initial title before paint.
    updateDisplayName();

    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(() => {
            const nextWidth =
              titleRef.current?.getBoundingClientRect().width ?? 0;

            if (Math.abs(nextWidth - lastWidth) < 0.5) return;

            lastWidth = nextWidth;
            updateDisplayName();
          })
        : null;

    if (resizeObserver) {
      resizeObserver.observe(title);
    } else {
      window.addEventListener("resize", updateDisplayName);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) updateDisplayName();
      });
    }

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateDisplayName);
    };
  }, [candidates, fullName]);

  return {
    displayName,
    fullName,
    titleRef,
    measureRef,
  };
};
