const {buildPaths,xml,INDEXING_READY}=require("../../server/global-voices/sitemap");
const state={master_enabled:true,directory_enabled:true,portraits_enabled:true,guest_enabled:true};
const profiles=[{id:"daniel-rene"}],articles=[{slug:"a-story",language:"en"},{slug:"a-story",language:"sr"}];
test("default interlock and master off",()=>{expect(INDEXING_READY).toBe(false);expect(buildPaths(state,profiles,articles,false)).toEqual([]);expect(buildPaths({...state,master_enabled:false},profiles,articles,true)).toEqual([]);});
test("independent eligible URLs and withdrawal",()=>{expect(buildPaths(state,profiles,articles,true)).toEqual(["/global-voices","/global-voices/art/a-story/en","/global-voices/art/a-story/sr","/global-voices/daniel-rene"]);expect(buildPaths({...state,portraits_enabled:false},profiles,articles,true)).toEqual(["/global-voices"]);expect(buildPaths({...state,guest_enabled:false},profiles,articles,true)).toEqual(["/global-voices","/global-voices/daniel-rene"]);});
test("reject malformed slugs, escape XML",()=>{expect(()=>buildPaths(state,[{id:"../x"}],[],true)).toThrow();expect(xml(["/a&b"])).toContain("/a&amp;b");});
