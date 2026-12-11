import { getProductTitleCandidates, selectFittingTitle } from "./useTwoLineProductTitle";

describe("getProductTitleCandidates", () => {
  test("prefers the full product name, then an explicit modal name", () => {
    expect(
      getProductTitleCandidates({
        name: "My Geisha Unseen Extrait de Parfum",
        modalName: "My Geisha Unseen Extrait",
        shortName: "Unseen",
      })
    ).toEqual([
      "My Geisha Unseen Extrait de Parfum",
      "My Geisha Unseen Extrait",
      "Unseen",
    ]);
  });

  test("builds a compact concentration fallback when modalName is absent", () => {
    expect(
      getProductTitleCandidates({
        name: "Essential Parfums Orange X Santal Eau de Parfum",
        shortName: "Orange X Santal",
      })
    ).toEqual([
      "Essential Parfums Orange X Santal Eau de Parfum",
      "Essential Parfums Orange X Santal EDP",
      "Orange X Santal",
    ]);
  });

  test("deduplicates equivalent title candidates", () => {
    expect(
      getProductTitleCandidates({
        name: "Nishane Hacivat X Extrait de Parfum",
        modalName: "Nishane Hacivat X Extrait de Parfum",
        shortName: "Hacivat X",
      })
    ).toEqual([
      "Nishane Hacivat X Extrait de Parfum",
      "Nishane Hacivat X Extrait",
      "Hacivat X",
    ]);
  });
});

describe("selectFittingTitle", () => {
  const candidates = getProductTitleCandidates({
    name: "French Avenue An Equestrian Series Pierce Eau de Parfum",
    modalName: "French Avenue An Equestrian Series Pierce EDP",
    shortName: "Pierce",
  });

  test("keeps full name at normal size when it fits", () => {
    expect(selectFittingTitle(candidates, () => true)).toEqual({
      name: candidates[0], scale: 1,
    });
  });

  test("prefers modal name at normal size over shrinking", () => {
    expect(selectFittingTitle(candidates, (name) => name === candidates[1])).toEqual({
      name: candidates[1], scale: 1,
    });
  });

  test("shrinks a longer title before falling back to Pierce", () => {
    expect(selectFittingTitle(candidates, (name, scale) =>
      name === candidates[1] && scale <= 0.91
    )).toEqual({ name: candidates[1], scale: 0.91 });
  });

  test("falls back to short name at normal size after bounded attempts", () => {
    const fits = jest.fn(() => false);
    expect(selectFittingTitle(candidates, fits)).toEqual({ name: "Pierce", scale: 1 });
    expect(fits.mock.calls.every(([, scale]) => scale >= 0.85)).toBe(true);
  });
});
