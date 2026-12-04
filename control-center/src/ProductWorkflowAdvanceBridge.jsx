import { useEffect } from "react";
import { supabase } from "./supabase";
import { createSerialPoll } from "./serialPoll.mjs";

const PREPARE_LABEL = "Prepare apply";
const READY_LABEL = "Mark ready for review";
const PRODUCT_WORKFLOW_UPDATED_EVENT = "playnice:product-workflow-updated";

function findOverviewButton() {
  return Array.from(document.querySelectorAll(".sidebar nav button"))
    .find((button) => button.textContent?.trim() === "Overview") || null;
}

function getCard(button) {
  return button?.closest(".draft-manager-card") || null;
}

function getCardSlug(button) {
  const card = getCard(button);
  const slug = card?.querySelector(".draft-manager-card-top > div:first-child > span")?.textContent?.trim();
  return slug || "";
}

function openReviewForSlug(slug) {
  const card = Array.from(document.querySelectorAll(".draft-manager-card")).find((item) =>
    item.querySelector(".draft-manager-card-top > div:first-child > span")?.textContent?.trim() === slug
  );
  if (!card) return false;
  const button = Array.from(card.querySelectorAll(".draft-manager-actions button"))
    .find((candidate) => candidate.textContent?.trim() === "Review changes");
  if (!button) return false;
  button.click();
  return true;
}

export default function ProductWorkflowAdvanceBridge() {
  useEffect(() => {
    let pending=null,scrollFrame=0;
    const cancel=()=>{pending?.poll?.stop();pending=null;};
    const handleClick=(event)=>{
      const button=event.target.closest("button");
      const label=button?.textContent?.trim();
      if(button?.closest(".draft-manager-close") || button?.closest(".cc-navigation")){cancel();return;}
      if(![PREPARE_LABEL,READY_LABEL].includes(label)||button.disabled)return;
      const slug=getCardSlug(button),panel=button.closest(".draft-manager-panel");
      if(!slug||!panel)return;
      cancel();
      const op={slug,panel,poll:null};
      pending=op;
      const prepared=label===PREPARE_LABEL;
      op.poll=createSerialPoll({
        delay:prepared?250:150,timeout:prepared?6000:3600,
        isCurrent:()=>pending===op&&panel.isConnected,
        read:async signal=>{
          const {data,error}=await supabase.from("product_drafts")
            .select(prepared?"product_slug,prepared_at":"product_slug,review_status")
            .eq("product_slug",slug).abortSignal(signal).maybeSingle();
          return error?null:data;
        },
        accept:row=>{
          if(row?.product_slug!==slug)return false;
          if(prepared&&row.prepared_at){
            panel.querySelector(".draft-manager-close")?.click();
            findOverviewButton()?.click();
            window.dispatchEvent(new CustomEvent(PRODUCT_WORKFLOW_UPDATED_EVENT,{detail:{productSlug:slug,prepared:true}}));
            if(scrollFrame)cancelAnimationFrame(scrollFrame);
            scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;window.scrollTo({top:0,behavior:"smooth"});});
            return true;
          }
          return !prepared&&row.review_status==="ready"&&openReviewForSlug(slug);
        },
        onStop:()=>{if(pending===op)pending=null;}
      });
    };
    const onBackdrop=e=>{if(e.target.matches?.(".draft-manager-backdrop"))cancel();};
    document.addEventListener("click",handleClick,true);
    document.addEventListener("mousedown",onBackdrop,true);
    const channel=supabase.channel("product-workflow-advance")
      .on("postgres_changes",{event:"UPDATE",schema:"public",table:"product_drafts"},payload=>pending?.poll?.deliver(payload.new))
      .subscribe();
    return ()=>{
      cancel();if(scrollFrame)cancelAnimationFrame(scrollFrame);
      document.removeEventListener("click",handleClick,true);
      document.removeEventListener("mousedown",onBackdrop,true);
      supabase.removeChannel(channel);
    };
  },[]);
  return null;
}
