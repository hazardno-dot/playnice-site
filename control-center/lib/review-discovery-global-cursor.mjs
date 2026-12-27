import {createHmac,timingSafeEqual} from "node:crypto";
const sign=(body,key)=>createHmac("sha256",key).update("gv-global-v1:"+body).digest("base64url");
export function encodeCursor({cursor,page,query,userId},key,now=Date.now()){
 if(!cursor||page>=5)return null;
 const body=Buffer.from(JSON.stringify({cursor,page,query,userId,expires:now+15*60000})).toString("base64url");
 return body+"."+sign(body,key);
}
export function decodeCursor(token,{query,userId},key,now=Date.now()){
 if(token==null)return {cursor:null,page:1};
 if(typeof token!=="string"||token.length>4096)throw new RangeError("Invalid continuation.");
 const parts=token.split(".");if(parts.length!==2||!parts.every(p=>/^[A-Za-z0-9_-]+$/.test(p)))throw new RangeError("Invalid continuation.");
 const expected=Buffer.from(sign(parts[0],key)),actual=Buffer.from(parts[1]);
 if(expected.length!==actual.length||!timingSafeEqual(expected,actual))throw new RangeError("Invalid continuation.");
 let v;try{v=JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8"));}catch{throw new RangeError("Invalid continuation.");}
 if(v.query!==query||v.userId!==userId||!Number.isFinite(v.expires)||v.expires<=now||!Number.isInteger(v.page)||v.page<1||v.page>=5||typeof v.cursor!=="string"||!/^[A-Za-z0-9_=-]{1,512}$/.test(v.cursor))throw new RangeError("Invalid or expired continuation.");
 return {cursor:v.cursor,page:v.page+1};
}
