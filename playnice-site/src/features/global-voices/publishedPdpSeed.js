import manifest from "./publishedPdpManifest.json";
// Visual hints only: no URLs, no authorization and no private metadata.
export function publishedPdpSeed(slug,source=manifest){
 const rows=source.version===1&&Object.prototype.hasOwnProperty.call(source.products,slug)?source.products[slug]:null;
 return Array.isArray(rows)?rows.filter(r=>r.productSlug===slug).slice(0,3):[];
}
