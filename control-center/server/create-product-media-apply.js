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

// Prepare blobs and tree without advancing any branch. Publish exactly one ref.
export async function stageMediaAtomic({github,readRef,repoPath,branch,baseSha,files,slug}) {
  const existing=await readRef(branch);
  const parent=existing?.object?.sha || baseSha;
  const base=await github(repoPath+"/git/commits/"+parent);
  const entries=[];
  for(const file of files){
    const blob=await github(repoPath+"/git/blobs",{method:"POST",body:JSON.stringify({content:file.content,encoding:"base64"})});
    if(!blob?.sha)throw new Error("Missing staged blob: "+file.path);
    entries.push({path:file.path,mode:"100644",type:"blob",sha:blob.sha});
  }
  const tree=await github(repoPath+"/git/trees",{method:"POST",body:JSON.stringify({base_tree:base.tree.sha,tree:entries})});
  if(!tree?.sha)throw new Error("Missing staged media tree.");
  const latestMain=await readRef("main");
  if(latestMain?.object?.sha!==baseSha)throw new Error("LIVE DRIFT: main changed during media staging. Retry.");
  if(tree.sha===base.tree.sha && existing)return {sha:parent,unchanged:true};
  const commit=await github(repoPath+"/git/commits",{method:"POST",body:JSON.stringify({message:"Stage Product media: "+slug+" ("+files.length+" files, atomic)",tree:tree.sha,parents:[parent]})});
  if(!commit?.sha)throw new Error("Missing staged media commit.");
  const latest=await readRef(branch);
  if(latest?.object?.sha!==existing?.object?.sha)throw new Error("Media staging branch changed concurrently. Retry.");
  if(existing){
    await github(repoPath+"/git/refs/heads/"+encodeURIComponent(branch),{method:"PATCH",body:JSON.stringify({sha:commit.sha,force:false})});
  }else{
    await github(repoPath+"/git/refs",{method:"POST",body:JSON.stringify({ref:"refs/heads/"+branch,sha:commit.sha})});
  }
  return commit;
}

async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed." });
  if (!SUPABASE_URL || !SUPABASE_KEY || !GITHUB_TOKEN) return json(res, 500, { error: "Product media environment is incomplete." });

  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const slug = String(req.body?.product_slug || "").trim().toLowerCase();
  if (!token) return json(res, 401, { error: "Admin session required." });
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return json(res, 400, { error: "A valid product_slug is required." });

  try {
    const userResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` } });
    const user = await readJson(userResponse, "Supabase Auth");
    if (!userResponse.ok || !user?.id) return json(res, 401, { error: "Admin session expired." });

    const adminResponse = await supabaseFetch(`/rest/v1/admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=user_id`, token);
    const admins = await readJson(adminResponse, "Supabase admin lookup");
    if (!adminResponse.ok || !Array.isArray(admins) || !admins.length) return json(res, 403, { error: "PlayNice admin access required." });

    const shop = decodeImage("Shop", req.body?.shop_base64);
    const justIn = decodeImage("Just In", req.body?.just_in_base64);
    assertDimensions("Shop", pngDimensions(shop.buffer), 600);
    assertDimensions("Just In", webpDimensions(justIn.buffer), 320);

    const signatureRequested = Boolean(req.body?.signature_base64 || req.body?.signature_thumb_base64);
    let signature, signatureThumb;
    if (signatureRequested) {
      signature = decodeImage("Signature", req.body?.signature_base64);
      signatureThumb = decodeImage("Signature thumbnail", req.body?.signature_thumb_base64);
      assertDimensions("Signature", webpDimensions(signature.buffer), 600);
      assertDimensions("Signature thumbnail", webpDimensions(signatureThumb.buffer), 320);
      if (signature.buffer.length > 500000 || signatureThumb.buffer.length > 30000) return json(res, 400, {error:"Signature media exceeds byte budget."});
    }

    let signatureHd;
    if(req.body?.signature_hd_base64){
      if(!signatureRequested)return json(res,400,{error:"HD requires a complete Signature pair."});
      signatureHd=decodeImage("Signature HD",req.body.signature_hd_base64);
      assertDimensions("Signature HD",webpDimensions(signatureHd.buffer),1200);
      if(signatureHd.buffer.length>200000||signatureHd.buffer.readUInt32LE(4)+8!==signatureHd.buffer.length)return json(res,400,{error:"Invalid Signature HD byte budget or WebP size."});
    }
    const draftResponse = await supabaseFetch(`/rest/v1/product_drafts?product_slug=eq.${encodeURIComponent(slug)}&select=product_slug,payload,review_status,apply_branch,apply_pr_number`, token);
    const drafts = await readJson(draftResponse, "Supabase Product draft");
    if (!draftResponse.ok) throw new Error(drafts?.message || "Could not read Product draft.");
    const draft = drafts?.[0] || null;
    if (draft?.apply_branch || draft?.apply_pr_number) return json(res, 409, { error: "A Product apply preview already exists. Return the Product to draft before replacing media." });

    const mainRef = await github(`/repos/${OWNER}/${REPO_NAME}/git/ref/heads/main`);
    const baseSha = mainRef.object.sha;
    const requestedBranch = String(req.body?.stage_branch || "").trim();
    const requestedBaseSha = String(req.body?.base_sha || "").trim();
    const savedStage = draft?.payload?.mediaStage;
    let branch = "";

    if (requestedBranch && requestedBaseSha === baseSha && requestedBranch.startsWith(`cc-product-media-stage-${slug}-`) && /^\d{12}$/.test(requestedBranch.slice(`cc-product-media-stage-${slug}-`.length)) && await readRef(requestedBranch)) {
      branch = requestedBranch;
    } else if (savedStage?.branch && savedStage.baseSha === baseSha && savedStage.branch.startsWith(`cc-product-media-stage-${slug}-`) && /^\d{12}$/.test(savedStage.branch.slice(`cc-product-media-stage-${slug}-`.length)) && await readRef(savedStage.branch)) {
      branch = savedStage.branch;
    } else {
      const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 12);
      branch = `cc-product-media-stage-${slug}-${stamp}`;

    }

    const files = [
      { slug, label: "shop", path: `${SHOP_PUBLIC_PREFIX}/products/${slug}.png`, content: shop.base64 },
      { slug, label: "just-in", path: `${SHOP_PUBLIC_PREFIX}/products/thumbs/${slug}.webp`, content: justIn.base64 },
    ];

    if (signatureRequested) files.push(
      {slug,label:"signature",path:`${SHOP_PUBLIC_PREFIX}/products/signature/${slug}.webp`,content:signature.base64},
      {slug,label:"signature-thumb",path:`${SHOP_PUBLIC_PREFIX}/products/signature/thumbs/${slug}.webp`,content:signatureThumb.base64}
    );

    if(signatureHd)files.push({slug,label:"signature-hd",path:`${SHOP_PUBLIC_PREFIX}/products/signature/hd/${slug}.webp`,content:signatureHd.base64});

    await stageMediaAtomic({github,readRef,repoPath:`/repos/${OWNER}/${REPO_NAME}`,branch,baseSha,files,slug});

    const now = new Date().toISOString();
    const mediaStage = {
      branch,
      baseSha,
      files: files.map((file) => file.path),
      shopPath: `/products/${slug}.png`,
      justInPath: `/products/thumbs/${slug}.webp`,
      stagedAt: now,
    };
    const mediaPayload = {
      ...(draft?.payload || {}),
      core: { ...(draft?.payload?.core || {}), image: mediaStage.shopPath },
      mediaStage,
    };

    if (draft) {
      const saveResponse = await supabaseFetch(`/rest/v1/product_drafts?product_slug=eq.${encodeURIComponent(slug)}`, token, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ payload: mediaPayload, review_status: "draft", reviewed_at: null, reviewed_by: null, approved_payload: null, prepared_at: null, prepared_by: null, updated_at: now }),
      });
      const saved = await readJson(saveResponse, "Supabase Product media stage");
      if (!saveResponse.ok) throw new Error(saved?.message || "Could not save staged Product media metadata.");
    } else {
      const saveResponse = await supabaseFetch("/rest/v1/product_drafts", token, {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ product_slug: slug, payload: mediaPayload, created_by: user.id, review_status: "draft", updated_at: now }),
      });
      const saved = await readJson(saveResponse, "Supabase Product media stage");
      if (!saveResponse.ok) throw new Error(saved?.message || "Could not create Product draft with staged media metadata.");
    }

    return json(res, 200, {
      ok: true,
      product_slug: slug,
      stage_branch: branch,
      base_sha: baseSha,
      files: mediaStage.files,
      shop_path: mediaStage.shopPath,
      just_in_path: mediaStage.justInPath,
      media_stage: mediaStage,
      draft_linked: true,
      staged_at: now,
    });
  } catch (error) {
    console.error("Product media staging failed", error);
    return json(res, 500, { error: error?.message || "Product media staging failed." });
  }
}

export const config = { maxDuration: 60 };
export default handler;
