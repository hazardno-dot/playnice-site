import { useEffect } from "react";
import { products } from "@shop/data/products/index.js";
import { supabase } from "./supabase";
import { createCatalogCountRefresh } from "./catalogCountRefresh.mjs";

const liveSlugs = new Set(products.map(product=>product.slug));
export default function ProductCatalogCountBridge(){
 useEffect(()=>{
  const stage=document.querySelector(".main-stage");
  if(!stage)return;
  const node=()=>stage.querySelector(".topbar h1")?.textContent?.trim()==="Products"?stage.querySelector(".catalog-count"):null;
  let visible=Boolean(node());
  const controller=new AbortController();
  const refresh=createCatalogCountRefresh({
   isVisible:()=>Boolean(node()),
   read:async()=>{const {data,error}=await supabase.from("product_drafts").select("product_slug").abortSignal(controller.signal);return error?null:(data||[]).filter(row=>!liveSlugs.has(row.product_slug)).length;},
   render:draftOnly=>{
    const countNode=node();if(!countNode)return;
    const label=draftOnly?`${products.length} live · ${draftOnly} draft-only`:`${products.length} live`;
    const title=draftOnly?`${products.length} live products and ${draftOnly} unpublished draft-only product${draftOnly===1?"":"s"}`:`${products.length} live products`;
    if(countNode.textContent!==label)countNode.textContent=label;
    if(countNode.getAttribute("title")!==title)countNode.setAttribute("title",title);
    if(countNode.getAttribute("aria-label")!==label)countNode.setAttribute("aria-label",label);
   }
  });
  const observer=new MutationObserver(()=>{const next=Boolean(node());if(next&&!visible)refresh.invalidate();visible=next;refresh.domChanged();});
  observer.observe(stage,{childList:true,subtree:true,characterData:true});
  refresh.mount();
  const invalidate=()=>refresh.invalidate();
  const channel=supabase.channel("product-catalog-count").on("postgres_changes",{event:"*",schema:"public",table:"product_drafts"},invalidate).subscribe();
  window.addEventListener("focus",invalidate);
  return()=>{observer.disconnect();refresh.dispose();controller.abort();supabase.removeChannel(channel);window.removeEventListener("focus",invalidate);};
 },[]);
 return null;
}
