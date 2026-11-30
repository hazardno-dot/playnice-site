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
