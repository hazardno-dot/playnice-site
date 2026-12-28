import {pendingPdpVisual} from "./pdpRevalidation";
const row={id:"a",url:"https://www.youtube.com/watch?v=GPC1h9X3GfM",creatorName:"Creator"};
const ready={key:JSON.stringify(["pdp","one",0]),state:"ready",rows:[row],truncated:false};
test("same PDP retains visuals but strips links during revalidation",()=>{const pending=pendingPdpVisual(ready,"pdp","one",1);expect(pending.rows).toEqual([{id:"a",creatorName:"Creator"}]);expect(pending.previewSeed).toBe(true);expect(row.url).toBeDefined();});
test("never retains another product or portrait",()=>{expect(pendingPdpVisual(ready,"pdp","two",1)).toBeNull();expect(pendingPdpVisual(ready,"portrait","one",1)).toBeNull();});
test("no stale visuals on confirmed removal, error or current revision",()=>{expect(pendingPdpVisual({...ready,rows:[]},"pdp","one",1)).toBeNull();expect(pendingPdpVisual({...ready,state:"error"},"pdp","one",1)).toBeNull();expect(pendingPdpVisual(ready,"pdp","one",0)).toBeNull();});
