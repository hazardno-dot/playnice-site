import {publishedPdpSeed} from "./publishedPdpSeed";
const row={id:"fixture",productSlug:"example",creatorId:"creator",creatorName:"Creator",platform:"youtube",contentType:"mention",placementType:"editorial"};
const fixture={version:1,products:{example:[row]}};
test("visual seed is scoped to a product and contains no link",()=>{expect(publishedPdpSeed("example",fixture)).toEqual([row]);expect(row.url).toBeUndefined();expect(publishedPdpSeed("another",fixture)).toEqual([]);expect(publishedPdpSeed("__proto__",fixture)).toEqual([]);});
test("empty manifest disables visual seeds",()=>{expect(publishedPdpSeed("example",{version:1,products:{}})).toEqual([]);});
test("visual seed caps rows and rejects wrong product",()=>{expect(publishedPdpSeed("example",{version:1,products:{example:[{...row,productSlug:"wrong"},row,row,row,row]}})).toHaveLength(3);});
