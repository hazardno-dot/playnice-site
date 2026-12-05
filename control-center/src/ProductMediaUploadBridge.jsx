import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "./supabase";
import { IMAGE_OPTIMIZER_PRESETS, formatImageBytes, optimizeImage } from "./imageOptimizer.mjs";
import "./product-media-upload.css";
import SignatureImageStudio from "./SignatureImageStudio";
import { products } from "@shop/data/products/index.js";

const PRODUCT_WORKFLOW_UPDATED_EVENT = "playnice:product-workflow-updated";
const PRODUCT_SOURCE_ACCEPT = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
const SHOP_PRESET = IMAGE_OPTIMIZER_PRESETS.productShop;
const JUST_IN_PRESET = IMAGE_OPTIMIZER_PRESETS.productJustIn;

function readResponse(response) {
  return response.text().then((text) => {
    try {
      return text ? JSON.parse(text) : null;
    } catch {
      throw new Error(`Server returned ${response.status}: ${text || response.statusText}`);
    }
  });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || "").split(",")[1] || "");
    reader.onerror = () => reject(reader.error || new Error("Could not read image."));
    reader.readAsDataURL(file);
  });
}

function getSelectedSlug() {
  const slugNode = document.querySelector(".detail-panel .product-detail .slug");
  return String(slugNode?.textContent || "").split(" · ")[0].trim();
}

function setNativeValue(element, value) {
  if (!element) return;
  const proto = element instanceof HTMLTextAreaElement
    ? window.HTMLTextAreaElement.prototype
    : element instanceof HTMLSelectElement
      ? window.HTMLSelectElement.prototype
      : window.HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
  descriptor?.set?.call(element, String(value ?? ""));
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

function setEditorImagePath(path) {
  const editor = document.querySelector(".product-detail.edit-mode");
  if (!editor) return;
  const field = [...editor.querySelectorAll(".edit-field")].find((item) =>
    item.querySelector(":scope > span")?.textContent?.trim() === "Image path"
  );
  const control = field?.querySelector("input, textarea");
  if (control) setNativeValue(control, path);
}

function ensureSlot(editor) {
  let slot = editor.querySelector(":scope > #product-media-upload-slot");
  const bulk = editor.querySelector(":scope > #product-bulk-paste-slot");
  const status = editor.querySelector(":scope > #product-media-status-slot");
  if (!slot) {
    slot = document.createElement("div");
    slot.id = "product-media-upload-slot";
    const warning = editor.querySelector(":scope > .draft-warning");
    if (status) editor.insertBefore(slot, status);
    else if (bulk) editor.insertBefore(slot, bulk);
    else if (warning) warning.insertAdjacentElement("afterend", slot);
    else editor.prepend(slot);
  } else if (bulk) {
    const validOrder = slot.nextElementSibling === bulk ||
      (status && slot.nextElementSibling === status && status.nextElementSibling === bulk);
    if (!validOrder) editor.insertBefore(slot, status || bulk);
  }
  return slot;
}

function MediaCard({ label, outputLabel, file, info, preview, contract, path, optimizing, onPick }) {
  return <div className={`product-media-card ${file ? "has-file" : ""}`}>
    <div className="product-media-card-head"><span>{label}</span><code>{path}</code></div>
    <label className="product-media-picker">
      <input type="file" accept={PRODUCT_SOURCE_ACCEPT} disabled={optimizing} onChange={(event) => onPick(event.target.files?.[0] || null)} />
      <strong>{optimizing ? "Optimizing…" : file ? "Replace source image" : "Choose image"}</strong>
      <small>{file && info
        ? `${info.originalWidth} × ${info.originalHeight}px · ${formatImageBytes(info.originalBytes)} → ${info.width} × ${info.height}px · ${formatImageBytes(info.bytes)}`
        : contract}</small>
    </label>
    {preview ? <img src={preview} alt={`${label} product preview`} /> : null}
    {info ? <div className="product-media-meta"><span>{info.width} × {info.height}px · {formatImageBytes(info.bytes)}</span><span>{outputLabel}</span></div> : null}
  </div>;
}

function OutputPreview({blob,label}) {
  const [url,setUrl]=useState("");
  useEffect(()=>{
    if(!blob){setUrl("");return;}
    const next=URL.createObjectURL(blob);
    setUrl(next);
    return ()=>URL.revokeObjectURL(next);
  },[blob]);
  return blob&&url?<img src={url} alt={label}/>:null;
}

export default function ProductMediaUploadBridge() {
  const [slot, setSlot] = useState(null);
  const [slug, setSlug] = useState("");
  const [shopFile, setShopFile] = useState(null);
  const [rawShopFile,setRawShopFile]=useState(null);
  const [hdMedia,setHdMedia]=useState(null);
  const [includeHd,setIncludeHd]=useState(true);
  const [signatureMedia, setSignatureMedia] = useState(null);
  const [justInFile, setJustInFile] = useState(null);
  const [shopInfo, setShopInfo] = useState(null);
  const [justInInfo, setJustInInfo] = useState(null);
  const [justInOrigin,setJustInOrigin]=useState(null);
  const generationRef=useRef(0);
  const [shopPreview, setShopPreview] = useState("");
  const [justInPreview, setJustInPreview] = useState("");
  const shopPreviewRef = useRef("");
  const justInPreviewRef = useRef("");
  const [busy, setBusy] = useState(false);
  const [optimizing, setOptimizing] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const mainStage = document.querySelector(".main-stage");
    if (!mainStage) return;
    let raf = 0;
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const editor = mainStage.querySelector(".product-detail.edit-mode");
        const nextSlug = getSelectedSlug();
        if (!editor || !nextSlug) {
          setSlot(null);
          setSlug("");
          return;
        }
        setSlot(ensureSlot(editor));
        setSlug((current) => current === nextSlug ? current : nextSlug);
      });
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(mainStage, { childList: true, subtree: true, characterData: true });
    return () => { cancelAnimationFrame(raf); observer.disconnect(); };
  }, []);

  useEffect(() => {
    generationRef.current++;
    setJustInOrigin(null);
    setRawShopFile(null);setHdMedia(null);setIncludeHd(true);setSignatureMedia(null);setShopFile(null); setJustInFile(null); setShopInfo(null); setJustInInfo(null);
    if (shopPreviewRef.current) URL.revokeObjectURL(shopPreviewRef.current);
    if (justInPreviewRef.current) URL.revokeObjectURL(justInPreviewRef.current);
    shopPreviewRef.current = ""; justInPreviewRef.current = "";
    setShopPreview(""); setJustInPreview("");
    setOptimizing(""); setError(""); setResult(null);
  }, [slug]);

  useEffect(() => () => {
    if (shopPreviewRef.current) URL.revokeObjectURL(shopPreviewRef.current);
    if (justInPreviewRef.current) URL.revokeObjectURL(justInPreviewRef.current);
  }, []);

  const pick = async (variant, sourceFile) => {
    setError(""); setResult(null);
    const isShop = variant === "shop";
    const generation=++generationRef.current;
    const current=()=>generationRef.current===generation;
    setJustInOrigin(null);
    if(isShop){setShopFile(null);setShopInfo(null);setShopPreview("");if(shopPreviewRef.current)URL.revokeObjectURL(shopPreviewRef.current);shopPreviewRef.current="";}
    else {setJustInFile(null);setJustInInfo(null);setJustInPreview("");if(justInPreviewRef.current)URL.revokeObjectURL(justInPreviewRef.current);justInPreviewRef.current="";}
    if (isShop) {
      setRawShopFile(null);setHdMedia(null);setIncludeHd(true);
      setSignatureMedia(null); setJustInFile(null); setJustInInfo(null); setJustInPreview("");
      if (justInPreviewRef.current) URL.revokeObjectURL(justInPreviewRef.current);
      justInPreviewRef.current = "";
    }
    const setFile = isShop ? setShopFile : setJustInFile;
    const setInfo = isShop ? setShopInfo : setJustInInfo;
    const setPreview = isShop ? setShopPreview : setJustInPreview;
    const previewRef = isShop ? shopPreviewRef : justInPreviewRef;
    if (!sourceFile) {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = "";
      setFile(null); setInfo(null); setPreview(""); return;
    }

    setOptimizing(variant);
    try {
      const preset = isShop ? SHOP_PRESET : JUST_IN_PRESET;
      const optimized = await optimizeImage(sourceFile, preset);
      if(!current())return;
      const extension = isShop ? "png" : "webp";
      const outputType = isShop ? "image/png" : "image/webp";
      const optimizedFile = new File([optimized.blob], `${slug || "product"}.${extension}`, { type: outputType, lastModified: Date.now() });

      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      const nextPreview = URL.createObjectURL(optimized.blob);
      previewRef.current = nextPreview;
      setFile(optimizedFile);
      if(isShop)setRawShopFile(sourceFile);
      setInfo({
        width: optimized.width,
        height: optimized.height,
        bytes: optimized.blob.size,
        originalWidth: optimized.originalWidth,
        originalHeight: optimized.originalHeight,
        originalBytes: optimized.originalBytes,
      });
      setPreview(nextPreview);
      if (isShop) {
        const thumb = await optimizeImage(sourceFile, JUST_IN_PRESET);
        if(!current())return;
        const thumbFile = new File([thumb.blob], (slug || "product") + ".webp", {type:"image/webp"});
        justInPreviewRef.current = URL.createObjectURL(thumb.blob);
        setJustInFile(thumbFile);
        setJustInPreview(justInPreviewRef.current);
        setJustInInfo({width:thumb.width,height:thumb.height,bytes:thumb.blob.size,originalWidth:thumb.originalWidth,originalHeight:thumb.originalHeight,originalBytes:thumb.originalBytes});
        setJustInOrigin({primary:sourceFile,source:sourceFile,mode:"primary"});
      }else{
        setJustInOrigin({primary:rawShopFile,source:sourceFile,mode:"override"});
      }
    } catch (optimizeError) {
      if(!current())return;
      setFile(null); setInfo(null); setPreview("");
      setError(`${isShop ? "Shop" : "Just In"} optimization failed: ${optimizeError.message || String(optimizeError)}`);
    } finally {
      if(current())setOptimizing("");
    }
  };

  const stageMedia = async () => {
    if (!slug || !shopFile || !justInFile || !rawShopFile || justInOrigin?.primary!==rawShopFile || optimizing || busy) return;
    const signature = signatureMedia?.sourceFile === shopFile ? signatureMedia : null;
    if (!signature) { setError("Generate Signature media from the selected Shop original before staging."); return; }
    setBusy(true); setError(""); setResult(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("Admin session expired. Sign in again.");
      const [shopBase64, justInBase64, signatureBase64, signatureThumbBase64] = await Promise.all([
        fileToBase64(shopFile),
        fileToBase64(justInFile),
        fileToBase64(signature.blob),
        fileToBase64(signature.thumbnail),
      ]);
      const hd=includeHd && hdMedia?.sourceFile===rawShopFile && rawShopFile ? hdMedia.blob : null;
      if(includeHd&&!hd) throw new Error("Review and approve the current HD preview before staging all five images.");
      const hdBase64=hd?await fileToBase64(hd):null;
      const response = await fetch("/api/create-product-media-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          product_slug: slug,
          shop_base64: shopBase64,
          just_in_base64: justInBase64,
          signature_base64: signatureBase64,
          signature_thumb_base64: signatureThumbBase64,
          ...(hdBase64?{signature_hd_base64:hdBase64}:{}),
        }),
      });
      const body = await readResponse(response);
      if (!response.ok) throw new Error(body?.error || "Could not stage Product media.");
      if (!body?.media_stage?.branch || !body?.media_stage?.baseSha) throw new Error("Product media staged, but staging metadata is incomplete.");
      setEditorImagePath(body.shop_path || `/products/${slug}.png`);
      setResult(body);
      window.dispatchEvent(new CustomEvent(PRODUCT_WORKFLOW_UPDATED_EVENT, { detail: { productSlug: slug, mediaStaged: true } }));
    } catch (uploadError) {
      setError(uploadError.message || String(uploadError));
    } finally {
      setBusy(false);
    }
  };

  if (!slot || !slug) return null;
  const catalogProduct = products.find((product) => product.slug === slug);
  const validJustIn=Boolean(rawShopFile&&justInFile&&justInOrigin?.primary===rawShopFile);
  const sourceLabel=info=>info?`${info.originalWidth} × ${info.originalHeight} px`:"—";
  const primaryLabel=sourceLabel(shopInfo);
  const justInLabel=validJustIn?sourceLabel(justInInfo):"—";
  return createPortal(<section className="product-media-panel">
    <div className="product-media-head">
      <div><span>PRODUCT MEDIA STUDIO</span><strong>1 · Upload original</strong></div>
      <small>Choose one high-resolution original bottle image. Shop, Just In, Signature and HD are generated from it. Nothing goes live until the existing preview and merge workflow.</small>
    </div>
    <div className="product-media-grid">
      <MediaCard
        label="PRIMARY SOURCE · Shop 600 × 600"
        outputLabel="PNG · contain"
        file={shopFile}
        info={shopInfo}
        preview={shopPreview}
        contract={`JPG / PNG / WebP → 600 × 600 PNG · contain · transparent padding · target ≤ ${formatImageBytes(SHOP_PRESET.maxBytes)}`}
        path={`/products/${slug}.png`}
        optimizing={Boolean(optimizing) || busy}
        onPick={(file) => pick("shop", file)}
      />
      <details className="media-studio-advanced"><summary>{validJustIn?(justInOrigin.mode==="primary"?"Just In · generated from primary":"Just In · custom override"):"Just In · automatic from primary"}</summary>
      <small>{validJustIn?`Source: ${justInOrigin.source.name} · ${justInLabel}`:"A fresh thumbnail is generated automatically after the primary upload."} Separate upload is optional.</small>
      <MediaCard
        label="JUST IN · 320 × 320"
        outputLabel="WebP · contain"
        file={justInFile}
        info={justInInfo}
        preview={justInPreview}
        contract={`JPG / PNG / WebP → 320 × 320 WebP · contain · transparent padding · target ≤ ${formatImageBytes(JUST_IN_PRESET.maxBytes)}`}
        path={`/products/thumbs/${slug}.webp`}
        optimizing={Boolean(optimizing) || busy}
        onPick={(file) => pick("just-in", file)}
      />
      {rawShopFile&&<button type="button" disabled={busy||Boolean(optimizing)} onClick={()=>pick("shop",rawShopFile)}>Regenerate from primary</button>}
      </details>
    </div>
    {error ? <div className="product-media-error">{error}</div> : null}
    {result ? <div className="product-media-result"><div><span>MEDIA STAGED</span><code>{result.stage_branch || "product draft"}</code></div><small>{result.media_stage?.files?.length || 2} optimized image files staged for {slug}. Continue with Bulk product input, review and Save Draft.</small></div> : null}
    <SignatureImageStudio key={slug} unifiedMediaStudio slug={slug} sourceFile={shopFile} rawSourceFile={rawShopFile} onHdReady={setHdMedia} onSignatureReady={setSignatureMedia} catalogImage={catalogProduct?.image} initialName={catalogProduct?.shortName || catalogProduct?.name || slug.replace(/-/g, " ")} />
    <fieldset className="media-studio-outputs">
      <legend>3 · Review outputs &amp; stage</legend>
      {rawShopFile&&<small style={{display:"block",marginBottom:10}}>Primary original: {rawShopFile.name} · {primaryLabel} · {formatImageBytes(rawShopFile.size)}. {validJustIn&&justInOrigin.mode==="override"?`Just In override: ${justInOrigin.source.name} · ${justInLabel}.`:"All five outputs use the current primary original."}</small>}
      <label><input type="checkbox" checked={includeHd} disabled={busy} onChange={e=>{setIncludeHd(e.target.checked);setResult(null);}}/> Include HD zoom image (recommended)</label>
      {!includeHd&&<small>Four standard images only. Existing published HD is not replaced; use this only when that is intentional.</small>}
      <div className="media-studio-output-grid">
        {[
          ["Shop · 600",shopFile,shopPreview],
          ["Just In · 320",validJustIn?justInFile:null,validJustIn?justInPreview:null],
          ["Signature · 600",signatureMedia?.sourceFile===shopFile&&shopFile?signatureMedia.blob:null],
          ["Signature thumb · 320",signatureMedia?.sourceFile===shopFile&&shopFile?signatureMedia.thumbnail:null],
          ["Signature HD · 1200",includeHd&&rawShopFile&&hdMedia?.sourceFile===rawShopFile?hdMedia.blob:null],
        ].map(([label,blob,url],i)=><div key={label}><strong>{label}</strong>{url?<img src={url} alt={label}/>:<OutputPreview blob={blob} label={label}/>}<small>{i===4&&!includeHd?"Not included":blob?"Ready · "+formatImageBytes(blob.size):i===4?"Review HD above":"Awaiting source / render"}</small>{blob&&<small>Source: {i===1?justInLabel:primaryLabel}{i===1&&justInOrigin?.mode==="override"?" · Override":" · Primary"}</small>}</div>)}
      </div>
      <div className="product-media-actions"><button className="primary" disabled={busy || Boolean(optimizing) || !shopFile || !validJustIn || signatureMedia?.sourceFile !== shopFile || (includeHd&&(!rawShopFile||hdMedia?.sourceFile!==rawShopFile))} onClick={stageMedia}>{busy ? "Staging media…" : includeHd?"Stage all 5 images":"Stage 4 standard images"}</button></div>
    </fieldset>
  </section>, slot);
}
