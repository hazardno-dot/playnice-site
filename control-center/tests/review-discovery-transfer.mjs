import assert from "node:assert/strict";
import {candidateDraft} from "../lib/review-discovery-transfer.mjs";
const creators=[{id:"eau-derica"}],products=[{slug:"sospiro-il-padrino"}],match={slug:"sospiro-il-padrino"};
const video={creatorId:"eau-derica",id:"GPC1h9X3GfM",title:"Fixture",matches:[match],status:"published",verified_at:"fake",show_pdp:true};
const r=candidateDraft(video,match,creators,products);
assert.equal(r.creatorId,"eau-derica");assert.equal(r.draft.status,"draft");assert.equal(r.draft.verified_at,null);assert.equal(r.draft.show_pdp,false);assert.equal(r.draft.content_language,"en");assert.equal(r.draft.content_type,"mention");assert.equal(r.draft.source_url,"https://www.youtube.com/watch?v=GPC1h9X3GfM");
assert.throws(()=>candidateDraft({...video,id:"bad"},match,creators,products));assert.throws(()=>candidateDraft({...video,creatorId:"unknown"},match,creators,products));assert.throws(()=>candidateDraft(video,{slug:"wrong"},creators,products));assert.throws(()=>candidateDraft({...video,matches:[]},match,creators,products));
console.log("PASS: discovery transfer requires current creator/product and source identity; draft-only defaults");
