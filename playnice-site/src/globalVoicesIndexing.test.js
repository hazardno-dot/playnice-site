const {indexingAllowed}=require("../server/global-voices/indexing");
const {renderHtml}=require("../server/global-voices/seo-document");
const state={master_enabled:true,directory_enabled:true,portraits_enabled:true};
const env={GV_INDEXING_ENABLED:"true",VERCEL_ENV:"production"};
test("indexing requires explicit production opt-in and all public launch flags",()=>{
 expect(indexingAllowed(state,env)).toBe(true);
 for(const k of Object.keys(state))expect(indexingAllowed({...state,[k]:false},env)).toBe(false);
 expect(indexingAllowed(null,env)).toBe(false);
 expect(indexingAllowed(state,{})).toBe(false);
 expect(indexingAllowed(state,{...env,VERCEL_ENV:"preview"})).toBe(false);
});
test("server HTML defaults to noindex and supports explicit approved indexing",()=>{
 const m={title:"Global Voices",description:"Editorial",language:"en",path:"/global-voices",type:"website",body:"<h1>Global Voices</h1>"};
 expect(renderHtml(m)).toContain('content="noindex, follow"');
 expect(renderHtml(m,true)).toContain('content="index, follow"');
 expect(renderHtml(m,true)).toContain('href="https://www.playniceshop.me/global-voices"');
});
