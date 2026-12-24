import hdAvailable from "./signatureHd.generated.json";
import available from "./signatureMedia.generated.json";
const signatures=new Set(available);
export function productDisplayImage(product,{thumbnail=false,originalThumbnail}={}){
  const original=product?.image||"/placeholder.png";
  if(signatures.has(product?.slug)) return "/products/signature/"+(thumbnail?"thumbs/":"")+product.slug+".webp";
  return thumbnail?(originalThumbnail||original):original;
}
export function fallbackProductImage(event,product,originalThumbnail){
  const img=event.currentTarget;
  const original=product?.image||"/placeholder.png";
  const current=img.getAttribute("src");
  const next=originalThumbnail&&current!==originalThumbnail&&current!==original?originalThumbnail:original;
  if(current!==next)img.setAttribute("src",next);
}

const hdSignatures=new Set(hdAvailable);
export function productZoomImage(product){return hdSignatures.has(product?.slug)?"/products/signature/hd/"+product.slug+".webp":productDisplayImage(product);}
export function fallbackZoomImage(event,product){const img=event.currentTarget,standard=productDisplayImage(product),current=img.getAttribute("src");if(current===productZoomImage(product)&&current!==standard){img.setAttribute("src",standard);return;}fallbackProductImage(event,product);}

// Shop cards use the existing 320px Signature thumbnail; larger/high-DPR slots can select 600px.
export function productCardImageSources(product){
  const src=productDisplayImage(product);
  if(!signatures.has(product?.slug)) return {src};
  const thumb=productDisplayImage(product,{thumbnail:true});
  return {src,srcSet:thumb+" 320w, "+src+" 600w",sizes:"(max-width: 640px) 150px, 200px"};
}
export function fallbackProductCardImage(event,product){
  const img=event.currentTarget;
  img.removeAttribute("srcset");
  img.removeAttribute("sizes");
  fallbackProductImage(event,product);
}
