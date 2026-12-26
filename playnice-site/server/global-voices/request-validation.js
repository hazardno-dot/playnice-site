// Bound parsed payloads even when Content-Length is absent or untrusted.
function validateJsonBody(req,max,keys){
 const length=req.headers?.["content-length"];
 if(length!==undefined){
  if(typeof length!=="string"||!/^\d+$/.test(length))return 400;
  if(Number(length)>max)return 413;
 }
 const body=req.body;
 if(!body||typeof body!=="object"||Array.isArray(body))return 400;
 try{if(Buffer.byteLength(JSON.stringify(body),"utf8")>max)return 413;}catch{return 400;}
 const actual=Object.keys(body);
 if(actual.length!==keys.length||!keys.every(k=>Object.prototype.hasOwnProperty.call(body,k)))return 400;
 return 0;
}
module.exports={validateJsonBody};
