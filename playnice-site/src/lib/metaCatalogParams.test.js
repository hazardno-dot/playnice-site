import { buildMetaCatalogParams } from "./metaCatalogParams";

test("uses the stable fragrance ID instead of the decant key", () => {
  expect(buildMetaCatalogParams([{ id: 129, key: "129-5ml-", quantity: 1 }])).toEqual({
    content_ids: ["129"],
    content_type: "product",
    contents: [{ id: "129", quantity: 1 }],
    num_items: 1,
  });
});

test("aggregates repeated fragrances and expands discovery bundles", () => {
  expect(buildMetaCatalogParams([
    { id: 129, quantity: 2 },
    { id: 129, quantity: 1 },
    { id: "discovery-set-test-129-132", type: "bundle", quantity: 2,
      bundleItems: [{ id: 129 }, { id: 132 }] },
  ])).toEqual({
    content_ids: ["129", "132"],
    content_type: "product",
    contents: [{ id: "129", quantity: 5 }, { id: "132", quantity: 2 }],
    num_items: 7,
  });
});

test("does not send synthetic IDs or invalid quantities to the catalog", () => {
  expect(buildMetaCatalogParams([
    { id: "hero-product" }, { key: "132-5ml" }, { id: 0 }, { id: 132, quantity: 0 },
    { type: "bundle", id: "discovery-set-empty" }, { id: "128" },
  ])).toEqual({
    content_ids: ["128"],
    content_type: "product",
    contents: [{ id: "128", quantity: 1 }],
    num_items: 1,
  });
});
