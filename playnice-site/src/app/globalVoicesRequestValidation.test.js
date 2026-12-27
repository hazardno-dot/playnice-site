const {validateJsonBody}=require("../../server/global-voices/request-validation");
const req=(body,headers={})=>({body,headers});
test("valid exact shape",()=>expect(validateJsonBody(req({creatorId:"a",active:true}),1024,["creatorId","active"])).toBe(0));
test("reject additional or missing fields",()=>{expect(validateJsonBody(req({a:1,b:2}),1024,["a"])).toBe(400);expect(validateJsonBody(req({}),1024,["a"])).toBe(400);});
test("bound actual UTF-8 size independently of declared length",()=>{expect(validateJsonBody(req({a:"ž".repeat(600)},{"content-length":"1"}),1024,["a"])).toBe(413);expect(validateJsonBody(req({a:"x".repeat(1100)}),1024,["a"])).toBe(413);});
test("reject invalid and excessive declared length",()=>{expect(validateJsonBody(req({a:1},{"content-length":"abc"}),1024,["a"])).toBe(400);expect(validateJsonBody(req({a:1},{"content-length":"2000"}),1024,["a"])).toBe(413);});
