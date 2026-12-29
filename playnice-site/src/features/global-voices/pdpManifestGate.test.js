const {seedFor,gatePdpRows}=require("./pdpManifestGate.cjs");
const row=(id,creatorId="c",productSlug="p")=>({id,creatorId,productSlug,platform:"youtube",contentType:"review",placementType:"editorial"});
const manifest={version:1,products:{p:[row("a"),row("b")]}};
test("runtime cannot add undeployed reviews or reorder deployed visuals",()=>{
 expect(gatePdpRows("p",[row("new"),row("b"),row("a")],manifest)).toEqual([row("a"),row("b")]);
 expect(gatePdpRows("unknown",[row("new","c","unknown")],manifest)).toEqual([]);
});
test("revoked or mismatched reviews disappear without deployment",()=>{
 expect(gatePdpRows("p",[row("b")],manifest)).toEqual([row("b")]);
 expect(gatePdpRows("p",[row("a","other"),row("b","c","other")],manifest)).toEqual([]);
 expect(gatePdpRows("p",[{...row("a"),placementType:"reciprocal"}],manifest)).toEqual([]);
 expect(seedFor("unknown",manifest)).toEqual([]);
});
