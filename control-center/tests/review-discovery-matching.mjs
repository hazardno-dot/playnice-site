import assert from "node:assert/strict";
import {buildCatalogIndex,matchVideo,normalize} from "../lib/review-discovery-matching.mjs";
const index=buildCatalogIndex([
{slug:"nishane-wulong-cha",name:"Nishane Wūlóng Chá Extrait de Parfum",shortName:"Wūlóng Chá"},
{slug:"wulong-x",name:"Nishane Wulong Cha X Extrait de Parfum",shortName:"Wulong Cha X"},
{slug:"ani-x",name:"Nishane Ani X Extrait de Parfum",shortName:"Ani X"},
{slug:"ani",name:"Nishane Ani Extrait de Parfum",shortName:"Ani"},
{slug:"sospiro-vibrato",name:"Sospiro Vibrato Eau de Parfum",shortName:"Vibrato"},
{slug:"sospiro-il-padrino",name:"Sospiro Il Padrino Eau de Parfum",shortName:"Il Padrino"},
{slug:"hidden",name:"Hidden Perfume Eau de Parfum",active:false}
]);
const m=(title,description="")=>matchVideo({title,description},index);
assert.equal(normalize("Wūlóng Chá"),"wulong cha");
assert.equal(m("Nishane Wulong Cha X Review")[0].slug,"wulong-x");
assert.ok(!m("Nishane Wulong Cha X Review").some(x=>x.slug==="nishane-wulong-cha"));
assert.equal(m("Nishane Ani X Review")[0].slug,"ani-x");
assert.ok(!m("Nishane Ani X Review").some(x=>x.slug==="ani"));
assert.equal(m("Sospiro Vibrato Review")[0].evidence,"title_brand_name");
assert.equal(m("Unboxing IL PADRINO")[0].evidence,"title_short_name");
assert.equal(m("My favourites","Sospiro Vibrato")[0].evidence,"description_brand_name");
assert.equal(m("Hidden Perfume").length,0);
assert.ok(m("Sospiro Vibrato Review").every(x=>x.requiresEditorialReview));
console.log("PASS: catalog evidence, accent normalization, version separation, hidden exclusion, editorial gate");

assert.ok(!matchVideo({title:"Wulong Cha X review"},index.filter(x=>x.slug!=="wulong-x")).some(x=>x.slug==="nishane-wulong-cha"));
assert.ok(!m("Sospiro Vibrato EDT").some(x=>x.slug==="sospiro-vibrato"));
assert.ok(m("Sospiro Vibrato EDP").some(x=>x.slug==="sospiro-vibrato"));
