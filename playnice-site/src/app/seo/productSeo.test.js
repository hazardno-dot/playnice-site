import { products } from "../../data/products";
import {
  getProductFromPathname,
  getProductSlug,
  getProductUrl,
  getProductStructuredData,
  getProductMetaDescription,
} from "./productSeo";

describe("productSeo routing contract", () => {
  test("resolves a canonical PDP pathname back to the same catalog product", () => {
    const product = products[0];
    const pathname = getProductUrl(product);

    expect(pathname).toBe(
      `/product/${getProductSlug(product)}`
    );

    expect(
      getProductFromPathname(pathname)
    ).toBe(product);
  });

  test("returns null for unknown, incomplete and malformed product routes", () => {
    expect(
      getProductFromPathname(
        "/product/not-a-real-product"
      )
    ).toBeNull();

    expect(
      getProductFromPathname("/product/")
    ).toBeNull();

    expect(
      getProductFromPathname(
        "/product/%E0%A4%A"
      )
    ).toBeNull();
  });

  test("does not treat nested paths as a PDP route", () => {
    const product = products[0];

    expect(
      getProductFromPathname(
        `${getProductUrl(product)}/extra`
      )
    ).toBeNull();
  });
});

describe("product SEO data contract", () => {
  test.each([
    ["Parfums de Marly Castley EDP", "Parfums de Marly"],
    ["French Avenue Pierce Men EDP", "French Avenue"],
    ["Bleu de Chanel EDP", "Chanel"],
    ["Goldfield & Banks Pacific Rock Moss", "Goldfield & Banks"],
    ["Tom Ford Noir Extreme", "Tom Ford"],
    ["Matiere Premiere Cologne Cedrat", "Matière Première"],
    ["Etat Libre d\'Orange You or Someone Like You Eau de Parfum", "Etat Libre d\'Orange"],
  ])("resolves complete brand for %s", (name, brand) => {
    expect(getProductStructuredData({name, sizes: {"5ml": 10}}).brand.name).toBe(brand);
  });
  test("infers a new fragrance house from the Control Center short name", () => {
    const product = {
      slug: "sospiro-vibrato",
      name: "Sospiro Vibrato Eau de Parfum",
      shortName: "Vibrato",
      sizes: {"2ml": 9, "5ml": 20, "10ml": 36},
    };
    expect(getProductStructuredData(product).brand.name).toBe("Sospiro");
  });

  test("still rejects ambiguous unknown brands with no valid short name", () => {
    const product = {slug: "unknown", name: "Unknown House Mystery", sizes: {"5ml": 10}};
    expect(() => getProductStructuredData(product)).toThrow("Meta feed: unrecognized brand");
  });

  test("prefers an explicit brand when one is supplied", () => {
    const product = {
      brand: "Sospiro", name: "Sospiro Vibrato Eau de Parfum",
      shortName: "Vibrato", sizes: {"5ml": 20},
    };
    expect(getProductStructuredData(product).brand.name).toBe("Sospiro");
  });
  test("discounted starting price agrees with offers", () => {
    const product = {name:"Afnan Test", sizes:{"5ml":10,"10ml":15}, discount:{size:"5ml",percent:20}};
    const schema = getProductStructuredData(product);
    expect(schema.offers[0].price).toBe("8");
    expect(getProductMetaDescription(product)).toContain("€8");
    expect(schema.offers[0]).not.toHaveProperty("availability");
    expect(schema).not.toHaveProperty("aggregateRating");
  });
  test("all catalog products have valid brands and positive prices", () => {
    for (const product of products) {
      const schema = getProductStructuredData(product);
      expect(schema.brand.name).toBeTruthy();
      expect(schema.offers.length).toBeGreaterThan(0);
      for (const offer of schema.offers) expect(Number(offer.price)).toBeGreaterThan(0);
    }
  });
});
