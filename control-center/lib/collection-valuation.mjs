import { canonicalProductName } from "./inventory-accounting.mjs";

const key = name => canonicalProductName(name).toLowerCase();
const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
const numeric = x => (typeof x === "number" || (typeof x === "string" && x.trim() !== "")) && Number.isFinite(Number(x));

export function buildCollectionValuation(products, inventoryRows) {
  if (!Array.isArray(products) || !products.length || !Array.isArray(inventoryRows)) return null;
  const index = new Map(), duplicates = new Set();
  for (const row of inventoryRows) {
    const k = key(row?.product_name);
    if (!k) continue;
    if (index.has(k)) duplicates.add(k);
    index.set(k,row);
  }
  const seen = new Set(), issues = [], rows = [];
  for (const p of products) {
    const k = key(p.name), stock = index.get(k), price = p.sizes?.["5ml"];
    if (!k || seen.has(k) || duplicates.has(k) || !stock || !numeric(stock.remaining_ml) || Number(stock.remaining_ml)<0 || !numeric(price) || Number(price)<=0) {
      issues.push(p.name || p.slug || "Unknown product");
      continue;
    }
    seen.add(k);
    const ml = Number(stock.remaining_ml), price5 = Number(price);
    rows.push({slug:p.slug,name:p.name,category:p.category,ml,price5,value:ml*price5/5,units:Math.floor(ml/5),wholeValue:Math.floor(ml/5)*price5});
  }
  const categories = [...new Set(rows.map(r=>r.category))].map(category=>{
    const group=rows.filter(r=>r.category===category);
    return {category,count:group.length,ml:round(group.reduce((s,r)=>s+r.ml,0)),value:round(group.reduce((s,r)=>s+r.value,0))};
  }).sort((a,b)=>b.value-a.value);
  const ml=round(rows.reduce((s,r)=>s+r.ml,0)), value=round(rows.reduce((s,r)=>s+r.value,0));
  return {complete:issues.length===0 && rows.length===products.length,issues,rows,categories,ml,value,
    units:rows.reduce((s,r)=>s+r.units,0),wholeValue:round(rows.reduce((s,r)=>s+r.wholeValue,0)),
    avg5:ml>0?round(value*5/ml):null,excluded: [...index.keys()].filter(k=>!seen.has(k)&&!products.some(p=>key(p.name)===k)).length};
}
