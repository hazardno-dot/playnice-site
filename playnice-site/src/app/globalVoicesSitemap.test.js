const {buildPaths,xml,sitemap}=require("../../server/global-voices/sitemap");
const {indexingAllowed}=require("../../server/global-voices/indexing");
const state={master_enabled:true,directory_enabled:true,portraits_enabled:true,guest_enabled:true};
const profiles=[{id:"daniel-rene"}];
const approved={GV_INDEXING_ENABLED:"true",VERCEL_ENV:"production"};
test("default interlock and all required launch flags",()=>{
 expect(indexingAllowed(state,{})).toBe(false);
 expect(indexingAllowed(state,{...approved,VERCEL_ENV:"preview"})).toBe(false);
 expect(indexingAllowed(state,approved)).toBe(true);
 expect(buildPaths(state,profiles,false)).toEqual([]);
 for(const key of ["master_enabled","directory_enabled","portraits_enabled"]){
  expect(buildPaths({...state,[key]:false},profiles,true)).toEqual([]);
 }
});
test("eligible URLs and withdrawal; guest articles remain excluded",()=>{
 expect(buildPaths(state,profiles,true)).toEqual(["/global-voices","/global-voices/daniel-rene"]);
 expect(buildPaths(state,[],true)).toEqual(["/global-voices"]);
 expect(buildPaths({...state,guest_enabled:false},profiles,true)).toEqual(buildPaths(state,profiles,true));
});
test("reject malformed slugs, escape XML",()=>{
 expect(()=>buildPaths(state,[{id:"../x"}],true)).toThrow();
 expect(xml(["/a&b"])).toContain("/a&amp;b");
});
test("locked sitemap returns empty XML without a database fetch",async()=>{
 const old=process.env.GV_INDEXING_ENABLED;
 delete process.env.GV_INDEXING_ENABLED;
 const res={setHeader:jest.fn(),status:jest.fn(),send:jest.fn()};
 try{
  await sitemap({method:"GET"},res,state);
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.send).toHaveBeenCalledWith(xml([]));
 }finally{if(old===undefined)delete process.env.GV_INDEXING_ENABLED;else process.env.GV_INDEXING_ENABLED=old;}
});
