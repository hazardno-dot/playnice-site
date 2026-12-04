import { useEffect } from "react";
import { supabase } from "./supabase";
import { createSerialPoll } from "./serialPoll.mjs";

const NOTE_WORKFLOW_UPDATED_EVENT = "playnice:note-workflow-updated";

function selectedNoteKey() {
  return document.querySelector(".main-stage .notes-detail-hero code")?.textContent?.trim() || "";
}

export default function NoteWorkflowAdvanceBridge() {
  useEffect(()=>{
    let pending=null;
    const cancel=()=>{pending?.poll?.stop();pending=null;};
    const handleClick=event=>{
      const button=event.target.closest("button");
      if(button?.closest(".cc-navigation")){cancel();return;}
      if(!button||button.disabled||button.textContent?.trim()!=="Approve"||!button.closest(".notes-workflow"))return;
      const noteKey=selectedNoteKey();
      if(!noteKey)return;
      cancel();
      const op={noteKey,poll:null};pending=op;
      op.poll=createSerialPoll({
        delay:150,timeout:3600,
        isCurrent:()=>pending===op&&selectedNoteKey()===noteKey,
        read:async signal=>{
          const {data,error}=await supabase.from("note_drafts").select("note_key,review_status").eq("note_key",noteKey).abortSignal(signal).maybeSingle();
          return error?null:data;
        },
        accept:row=>{
          if(row?.note_key!==noteKey||row.review_status!=="approved")return false;
          window.dispatchEvent(new CustomEvent(NOTE_WORKFLOW_UPDATED_EVENT,{detail:{noteKey,approved:true}}));
          return true;
        },
        onStop:()=>{if(pending===op)pending=null;}
      });
    };
    document.addEventListener("click",handleClick,true);
    const channel=supabase.channel("note-workflow-advance")
      .on("postgres_changes",{event:"UPDATE",schema:"public",table:"note_drafts"},payload=>pending?.poll?.deliver(payload.new))
      .subscribe();
    return ()=>{
      cancel();
      document.removeEventListener("click",handleClick,true);
      supabase.removeChannel(channel);
    };
  },[]);
  return null;
}
