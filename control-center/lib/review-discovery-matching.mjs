// Metadata evidence only: never infer ownership, actual review quality or exact version.
export const normalize=value=>String(value??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[’'‘]/g,"").replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
const contains=(text,phrase)=>!!phrase&&(" "+text+" ").includes(" "+phrase+" ");
const concentration=/\b(?:eau de parfum|eau de toilette|eau de cologne|extrait de parfum|parfum intense|edp|edt|edc|extrait|parfum)\b/g;
const versionWords=new Set(["x","intense","intensely","elixir","absolu","absolute","extreme","parfum","extrait","edp","edt","edc","cologne","sport","le","limited","edition","original","2025","2026","2027","eau","fraiche"]);
const aliases={
 "parfums-de-marly-castley":["pdm castley"],
 "etat-libre-dorange-you-or-someone-like-you":["eldo you or someone like you","etat libre dorange you or someone like you"],
 "goldfield-banks-ingenious-ginger":["goldfield and banks ingenious ginger","goldfield banks ingenious ginger"],
 "nishane-wulong-cha":["nishane wulong cha"],
 "sospiro-il-padrino":["sospiro il padrino"],
 "sospiro-vibrato":["sospiro vibrato"]
};
export function buildCatalogIndex(products){
 return products.filter(p=>p&&typeof p.slug==="string"&&typeof p.name==="string"&&p.active!==false&&p.enabled!==false&&p.hidden!==true).map(p=>{
  const full=normalize(p.name),base=full.replace(concentration," ").replace(/\s+/g," ").trim();
  const short=normalize(p.shortName);
  const forms=[...new Set([full,base,...(aliases[p.slug]||[]).map(normalize)])].filter(x=>x.length>=5);
  return {slug:p.slug,name:p.name,category:p.category,forms,short:short.length>=5?short:"",base,full};
 });
}
function evidence(text,entry){
 let best=null;
 for(const term of entry.forms){
  const i=(" "+text+" ").indexOf(" "+term+" ");if(i<0)continue;
  const next=text.slice(i+term.length).trim().split(" ")[0];
  const explicit=next==="edp"?"eau de parfum":next==="edt"?"eau de toilette":next==="edc"?"eau de cologne":null;
  if(explicit&&!entry.full.includes(explicit))continue;
  // A longer explicit version must not silently collapse into the base product.
  if(term!==entry.full&&versionWords.has(next)&&!entry.full.includes(term+" "+next)&&!(explicit&&entry.full.includes(term+" "+explicit)))continue;
  if(!best||term.length>best.length)best=term;
 }
 return best;
}
export function matchVideo(video,index){
 const title=normalize(video.title),description=normalize(video.description);
 const hits=[];
 for(const p of index){
  const t=evidence(title,p),d=evidence(description,p);
  const shortTitle=!!p.short&&!!evidence(title,{...p,forms:[p.short]});
  if(t||d||shortTitle)hits.push({slug:p.slug,name:p.name,category:p.category,evidence:t?"title_brand_name":shortTitle?"title_short_name":"description_brand_name",matchedText:t|| (shortTitle?p.short:d),requiresEditorialReview:true});
 }
 // Suppress short-name matches contained in a more specific product name in the same title.
 return hits.filter(h=>!hits.some(k=>k.slug!==h.slug&&k.evidence==="title_brand_name"&&h.evidence==="title_short_name"&&contains(k.matchedText,h.matchedText))).sort((a,b)=>["title_brand_name","title_short_name","description_brand_name"].indexOf(a.evidence)-["title_brand_name","title_short_name","description_brand_name"].indexOf(b.evidence)||b.matchedText.length-a.matchedText.length||a.slug.localeCompare(b.slug));
}
