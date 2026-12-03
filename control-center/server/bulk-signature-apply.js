import {signatureReleaseState} from "../lib/signature-release-status.mjs";
import {createHmac,createHash,timingSafeEqual,randomUUID} from "node:crypto";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO = "hazardno-dot/playnice-site";
const [OWNER, REPO_NAME] = REPO.split("/");
const SHOP_PUBLIC_PREFIX = "playnice-site/public";
const MAX_IMAGE_BYTES = 1_500_000;
const GITHUB_RETRY_STATUSES = new Set([409, 429, 502, 503, 504]);
const GITHUB_MAX_ATTEMPTS = 3;

const json = (res, status, body) => res.status(status).json(body);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function readJson(response, label) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`${label} returned a non-JSON response (${response.status}).`);
  }
}

async function supabaseFetch(path, token, options = {}) {
  return fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
}

async function github(path, options = {}) {
  let lastError;
  for (let attempt = 1; attempt <= GITHUB_MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`https://api.github.com${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
      });
      const data = response.status === 204 ? null : await readJson(response, "GitHub API");
      if (response.ok) return data;

      const error = new Error(data?.message || `GitHub request failed (${response.status})`);
      error.status = response.status;
      lastError = error;
      if (!GITHUB_RETRY_STATUSES.has(response.status) || attempt === GITHUB_MAX_ATTEMPTS) throw error;
      await sleep(350 * attempt);
    } catch (error) {
      lastError = error;
      if (error?.status && !GITHUB_RETRY_STATUSES.has(error.status)) throw error;
      if (attempt === GITHUB_MAX_ATTEMPTS) throw error;
      await sleep(350 * attempt);
    }
  }
  throw lastError || new Error("GitHub request failed.");
}

async function githubFile(path, branch) {
  try {
    return await github(`/repos/${OWNER}/${REPO_NAME}/contents/${path}?ref=${encodeURIComponent(branch)}`);
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

async function readRef(branch) {
  try {
    return await github(`/repos/${OWNER}/${REPO_NAME}/git/ref/heads/${encodeURIComponent(branch)}`);
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

function cleanBase64(value = "") {
  return String(value).replace(/^data:image\/(?:png|webp);base64,/i, "").replace(/\s+/g, "");
}

function decodeImage(label, value) {
  const base64 = cleanBase64(value);
  if (!base64) throw new Error(`${label} image is required.`);
  const buffer = Buffer.from(base64, "base64");
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) throw new Error(`${label} image must be smaller than 1.5 MB.`);
  return { buffer, base64: buffer.toString("base64") };
}

function pngDimensions(buffer) {
  const signature = "89504e470d0a1a0a";
  if (buffer.length < 24 || buffer.subarray(0, 8).toString("hex") !== signature) throw new Error("Shop image must be a valid PNG file.");
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function webpDimensions(buffer) {
  if (buffer.length < 30 || buffer.subarray(0, 4).toString("ascii") !== "RIFF" || buffer.subarray(8, 12).toString("ascii") !== "WEBP") throw new Error("Just In image must be a valid WebP file.");
  const chunk = buffer.subarray(12, 16).toString("ascii");
  if (chunk === "VP8X") return { width: 1 + buffer[24] + (buffer[25] << 8) + (buffer[26] << 16), height: 1 + buffer[27] + (buffer[28] << 8) + (buffer[29] << 16) };
  if (chunk === "VP8L") {
    if (buffer[20] !== 0x2f) throw new Error("Just In WebP lossless header is invalid.");
    const b1 = buffer[21], b2 = buffer[22], b3 = buffer[23], b4 = buffer[24];
    return { width: 1 + (((b2 & 0x3f) << 8) | b1), height: 1 + (((b4 & 0x0f) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6)) };
  }
  if (chunk === "VP8 ") {
    if (buffer[23] !== 0x9d || buffer[24] !== 0x01 || buffer[25] !== 0x2a) throw new Error("Just In WebP frame header is invalid.");
    return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
  }
  throw new Error("Unsupported Just In WebP encoding.");
}

function assertDimensions(label, dimensions, size) {
  if (dimensions.width !== size || dimensions.height !== size) throw new Error(`${label} image must be exactly ${size} × ${size}px; received ${dimensions.width} × ${dimensions.height}px.`);
}


const root="/repos/"+REPO, prefix="playnice-site/public/products/";
const sha=v=>typeof v==="string"&&/^[a-f0-9]{40}$/.test(v);
const slugOk=v=>typeof v==="string"&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)&&v.length<=150;
const sourceOk=v=>typeof v==="string"&&/^\/products\/[\p{L}\p{M}\p{N}._'’ -]+\.(?:png|webp|jpe?g)$/iu.test(v)&&!v.includes("..");
const sign=v=>createHmac("sha256",GITHUB_TOKEN).update(JSON.stringify(v)).digest("hex");
function verified(v,s){if(typeof s!=="string"||! /^[a-f0-9]{64}$/.test(s))return false;return timingSafeEqual(Buffer.from(sign(v),"hex"),Buffer.from(s,"hex"));}
async function mainSnapshot(){
 const ref=await github(root+"/git/ref/heads/main");
 const commit=await github(root+"/git/commits/"+ref.object.sha);
 const tree=await github(root+"/git/trees/"+commit.tree.sha+"?recursive=1");
 if(tree.truncated)throw Error("Repository tree incomplete.");
 return {head:ref.object.sha,tree:commit.tree.sha,paths:new Map(tree.tree.filter(x=>x.type==="blob").map(x=>[x.path,x.sha]))};
}
function signaturePaths(slug){return [prefix+"signature/"+slug+".webp",prefix+"signature/thumbs/"+slug+".webp"];}
function image(value,size,limit){
 if(typeof value!=="string"||value.length>Math.ceil(limit/3)*4||value.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error("Invalid Signature base64.");
 const data=decodeImage("Signature",value);
 if(data.buffer.length>limit||data.buffer.readUInt32LE(4)+8!==data.buffer.length)throw Error("Invalid WebP size.");
 assertDimensions("Signature",webpDimensions(data.buffer),size);
 return data.base64;
}
export default async function handler(req,res){
 if(req.method!=="POST")return json(res,405,{error:"Method not allowed."});
 if(!SUPABASE_URL||!SUPABASE_KEY||!GITHUB_TOKEN)return json(res,500,{error:"Bulk Signature environment incomplete."});
 const auth=req.headers.authorization||"",token=auth.startsWith("Bearer ")?auth.slice(7):"";
 if(!token)return json(res,401,{error:"Admin session required."});
 try{
  const ur=await fetch(SUPABASE_URL+"/auth/v1/user",{headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+token}});
  const user=await readJson(ur,"Supabase Auth");
  if(!ur.ok||!user?.id)return json(res,401,{error:"Admin session expired."});
  const ar=await supabaseFetch("/rest/v1/admin_users?user_id=eq."+encodeURIComponent(user.id)+"&select=user_id",token);
  const admins=await readJson(ar,"Admin lookup");
  if(!ar.ok||!Array.isArray(admins)||!admins.length)return json(res,403,{error:"PlayNice admin access required."});
  const body=req.body||{},action=body.action;
  if(action==="signature-release-status"){
   const slug=body.slug,number=body.pr,branch=body.branch;
   if(!slugOk(slug)||!Number.isSafeInteger(number)||number<1||typeof branch!=="string"||!branch.startsWith("cc-signature-update-"+slug+"-")||!/^[a-f0-9]{16}$/.test(branch.slice(("cc-signature-update-"+slug+"-").length)))return json(res,400,{error:"Invalid Signature release reference."});
   const pr=await github(root+"/pulls/"+number);
   if(pr.head?.ref!==branch||pr.head?.repo?.full_name!==REPO||pr.base?.ref!=="main")return json(res,409,{error:"Signature release reference does not match the PR."});
   const statuses=pr.merged&&sha(pr.merge_commit_sha)?(await github(root+"/commits/"+pr.merge_commit_sha+"/status")).statuses||[]:[];
   return json(res,200,{ok:true,state:signatureReleaseState(pr,statuses),pr:number,merged:Boolean(pr.merged)});
  }
  if(action==="publish-signature-preview"||action==="inspect-signature-update"){
   const slug=body.slug;
   if(!slugOk(slug))throw Error("Invalid product slug.");
   const main=await mainSnapshot();
   const paths=signaturePaths(slug),hdPath=prefix+"signature/hd/"+slug+".webp";
   if(!paths.every(p=>main.paths.has(p)))throw Error("Published Signature pair required.");

   const contents=[image(body.main,600,500000),image(body.thumb,320,30000)];
   if(body.hd){paths.push(hdPath);contents.push(image(body.hd,1200,200000));}
   const hashes=contents.map(content=>{const bytes=Buffer.from(content,"base64");return createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");});
   const changed=paths.map((path,i)=>({path,sha:hashes[i],i})).filter(x=>main.paths.get(x.path)!==x.sha);
   const needsHd=main.paths.has(hdPath)&&!body.hd&&changed.some(x=>x.path!==hdPath);
   const plan={base:main.head,slug,hashes,paths:changed.map(x=>x.path)};
   if(action==="inspect-signature-update")return json(res,200,{ok:true,plan,needsHd,proof:sign(plan)});
   if(needsHd)return json(res,409,{error:"This product has published HD media. Approve a matching HD source before updating Signature colors."});
   if(body.proof&&!verified(plan,body.proof))return json(res,409,{error:"Published media or composition changed. Review the update again."});
   if(!changed.length)return json(res,200,{ok:true,unchanged:true});
   const branch="cc-signature-update-"+slug+"-"+createHash("sha256").update(JSON.stringify(plan)).digest("hex").slice(0,16);
   const openPr=async()=>{const prs=await github(root+"/pulls?state=open&head="+encodeURIComponent(OWNER+":"+branch));return prs[0];};
   const existing=await readRef(branch);
   if(existing){
    const pr=await openPr();
    if(pr)return json(res,200,{ok:true,pr:pr.number,url:pr.html_url,branch,files:changed.length});
    const ec=await github(root+"/git/commits/"+existing.object.sha);
    const et=await github(root+"/git/trees/"+ec.tree.sha+"?recursive=1");
    const em=new Map(et.tree.filter(x=>x.type==="blob").map(x=>[x.path,x.sha]));
    if(et.truncated||ec.parents?.[0]?.sha!==main.head||changed.some(x=>em.get(x.path)!==x.sha)||[...em].some(([path,hash])=>hash!==(changed.find(x=>x.path===path)?.sha||main.paths.get(path)))||[...main.paths.keys()].some(path=>!em.has(path)))return json(res,409,{error:"Existing update branch differs. Inspect before retry."});
    const pr2=await github(root+"/pulls",{method:"POST",body:JSON.stringify({title:"Signature update — "+slug,head:branch,base:"main",draft:true,body:"Approved Signature outputs only. Visual QA required."})});
    return json(res,200,{ok:true,pr:pr2.number,url:pr2.html_url,branch,files:changed.length});
   }
   const entries=await Promise.all(changed.map(async x=>{
    const blob=await github(root+"/git/blobs",{method:"POST",body:JSON.stringify({content:contents[x.i],encoding:"base64"})});
    if(blob.sha!==x.sha)throw Error("Invalid Git blob response.");
    return {path:x.path,mode:"100644",type:"blob",sha:blob.sha};
   }));
   const tree=await github(root+"/git/trees",{method:"POST",body:JSON.stringify({base_tree:main.tree,tree:entries})});
   const commit=await github(root+"/git/commits",{method:"POST",body:JSON.stringify({message:"Signature appearance: "+slug,tree:tree.sha,parents:[main.head]})});
   const latest=await github(root+"/git/ref/heads/main");
   if(latest.object.sha!==main.head)return json(res,409,{error:"Main changed. Review and retry."});
   await github(root+"/git/refs",{method:"POST",body:JSON.stringify({ref:"refs/heads/"+branch,sha:commit.sha})});
   const pr=await github(root+"/pulls",{method:"POST",body:JSON.stringify({title:"Signature appearance — "+slug,head:branch,base:"main",draft:true,body:"Approved Signature outputs only; originals and product data unchanged. Visual QA and explicit merge required."})});
   return json(res,200,{ok:true,pr:pr.number,url:pr.html_url,branch,files:entries.length});
  }
  if(action==="publish-hd-preview"){
   const slug=body.slug;
   if(!slugOk(slug))throw Error("Invalid product slug.");
   const main=await mainSnapshot();
   if(!signaturePaths(slug).every(p=>main.paths.has(p)))throw Error("Publish the standard Signature pair first.");
   const content=image(body.hd,1200,200000);
   const path=prefix+"signature/hd/"+slug+".webp";
   const blob=await github(root+"/git/blobs",{method:"POST",body:JSON.stringify({content,encoding:"base64"})});
   if(!sha(blob.sha))throw Error("Invalid Git blob response.");
   if(main.paths.get(path)===blob.sha)return json(res,200,{ok:true,unchanged:true});
   const branch="cc-signature-hd-"+slug+"-"+blob.sha.slice(0,12);
   if(await readRef(branch)){
    const prs=await github(root+"/pulls?state=open&head="+encodeURIComponent(OWNER+":"+branch));
    if(prs.length)return json(res,200,{ok:true,pr:prs[0].number,url:prs[0].html_url,branch});
    return json(res,409,{error:"Existing HD branch requires inspection: "+branch});
   }
   const entries=[{path,mode:"100644",type:"blob",sha:blob.sha}];
   const tree=await github(root+"/git/trees",{method:"POST",body:JSON.stringify({base_tree:main.tree,tree:entries})});
   const commit=await github(root+"/git/commits",{method:"POST",body:JSON.stringify({message:"Signature HD: "+slug,tree:tree.sha,parents:[main.head]})});
   const latest=await github(root+"/git/ref/heads/main");
   if(latest.object.sha!==main.head)return json(res,409,{error:"Main changed. Retry HD preparation."});
   await github(root+"/git/refs",{method:"POST",body:JSON.stringify({ref:"refs/heads/"+branch,sha:commit.sha})});
   const pr=await github(root+"/pulls",{method:"POST",body:JSON.stringify({title:"Signature HD — "+slug,head:branch,base:"main",draft:true,body:"Single approved HD asset only. Standard media and catalog unchanged. Requires preview QA and explicit merge."})});
   return json(res,200,{ok:true,pr:pr.number,url:pr.html_url,branch,commit:commit.sha});
  }
  if(action==="begin"){
   const main=await mainSnapshot();
   const session={id:randomUUID(),user:user.id,base:main.head,expires:Date.now()+2*60*60*1000};
   return json(res,200,{session,proof:sign(session)});
  }
  const session=body.session;
  if(!session||!verified(session,body.proof)||session.user!==user.id||session.expires<Date.now()||!sha(session.base))return json(res,409,{error:"Invalid or expired preparation. Prepare again."});
  if(action==="prepare"){
   const items=body.items;
   if(!Array.isArray(items)||!items.length||items.length>5||JSON.stringify(items).length>3000000)return json(res,400,{error:"Invalid preparation batch."});
   const main=await mainSnapshot();
   if(main.head!==session.base)return json(res,409,{error:"Main changed. Prepare again."});
   const seen=new Set(),pairs=[];
   for(const p of items){
    if(!slugOk(p.slug)||seen.has(p.slug)||!sourceOk(p.sourcePath)||!main.paths.has("playnice-site/public"+p.sourcePath))throw Error("Unknown or duplicate original.");
    seen.add(p.slug);
    const data=[image(p.main,600,500000),image(p.thumb,320,30000)];
    pairs.push({slug:p.slug,sourcePath:p.sourcePath,data});
   }
   const receipts=[];
   for(const p of pairs){
    const hashes=[];
    for(const content of p.data){
     const b=await github(root+"/git/blobs",{method:"POST",body:JSON.stringify({content,encoding:"base64"})});
     if(!sha(b.sha))throw Error("Invalid Git blob response.");
     hashes.push(b.sha);
    }
    const receipt={session:session.id,slug:p.slug,sourcePath:p.sourcePath,hashes};
    receipts.push({receipt,proof:sign(receipt)});
   }
   return json(res,200,{receipts});
  }
  if(action==="finalize"){
   const items=body.receipts;
   if(!Array.isArray(items)||!items.length||items.length>500)return json(res,400,{error:"Invalid final manifest."});
   const seen=new Set(),entries=[];
   const main=await mainSnapshot();
   if(main.head!==session.base)return json(res,409,{error:"Main changed. Prepare again."});
   for(const item of items){
    const r=item.receipt;
    if(!r||!verified(r,item.proof)||r.session!==session.id||!slugOk(r.slug)||seen.has(r.slug)||!sourceOk(r.sourcePath)||!main.paths.has("playnice-site/public"+r.sourcePath)||!Array.isArray(r.hashes)||r.hashes.length!==2||!r.hashes.every(sha))throw Error("Invalid prepared pair.");
    seen.add(r.slug);
    signaturePaths(r.slug).forEach((path,i)=>{if(main.paths.get(path)!==r.hashes[i])entries.push({path,mode:"100644",type:"blob",sha:r.hashes[i]});});
   }
   if(!entries.length)return json(res,200,{ok:true,unchanged:true,products:seen.size,files:0});
   const branch="cc-signature-bulk-"+session.id;
   const existing=await readRef(branch);
   if(existing){
    const prs=await github(root+"/pulls?state=open&head="+encodeURIComponent(OWNER+":"+branch));
    if(prs.length)return json(res,200,{ok:true,branch,pr:prs[0].number,url:prs[0].html_url,products:seen.size,files:entries.length});
    return json(res,409,{error:"Preview branch already exists without PR. Inspect "+branch+" before retry."});
   }
   const tree=await github(root+"/git/trees",{method:"POST",body:JSON.stringify({base_tree:main.tree,tree:entries})});
   const commit=await github(root+"/git/commits",{method:"POST",body:JSON.stringify({message:"PlayNice bulk Signature media ("+seen.size+" products)",tree:tree.sha,parents:[main.head]})});
   const latest=await github(root+"/git/ref/heads/main");
   if(latest.object.sha!==main.head)return json(res,409,{error:"Main changed. Prepare again."});
   await github(root+"/git/refs",{method:"POST",body:JSON.stringify({ref:"refs/heads/"+branch,sha:commit.sha})});
   const pr=await github(root+"/pulls",{method:"POST",body:JSON.stringify({title:"Bulk Signature media — "+seen.size+" fragrances",head:branch,base:"main",draft:true,body:"Approved Signature media only. Original images and product data unchanged. Requires visual QA and separate merge approval."})});
   return json(res,200,{ok:true,branch,commit:commit.sha,pr:pr.number,url:pr.html_url,products:seen.size,files:entries.length});
  }
  return json(res,400,{error:"Unknown bulk action."});
 }catch(error){return json(res,error.status===429?429:400,{error:error.message||"Bulk Signature request failed."});}
}
