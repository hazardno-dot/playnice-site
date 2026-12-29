import {seedFor,gatePdpRows} from "./pdpManifestGate";
import serverGate from "./pdpManifestGate.cjs";
const row=(id)=>({id,creatorId:"creator",productSlug:"p",platform:"youtube",contentType:"review",placementType:"editorial"});
const manifest={version:1,products:{p:[row("a"),row("b")]}};
test("browser module imports and matches server gate",()=>{
 const rows=[row("new"),row("b"),row("a")];
 expect(seedFor("p",manifest)).toEqual([row("a"),row("b")]);
 expect(gatePdpRows("p",rows,manifest)).toEqual(serverGate.gatePdpRows("p",rows,manifest));
 expect(gatePdpRows("p",[row("b")],manifest)).toEqual([row("b")]);
 expect(gatePdpRows("other",rows,manifest)).toEqual([]);
});
