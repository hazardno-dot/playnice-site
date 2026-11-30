import React,{useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {productDisplayImage,fallbackProductImage} from "./signatureMedia";
import TheNoteMap from "../note-map/TheNoteMap";
import "./product-image-zoom.css";
const clamp=n=>Math.max(1,Math.min(4,n));
export default function ProductImageZoom({product,lang,discount=false,notesMode=false}){
 const [open,setOpen]=useState(false),[scale,setScale]=useState(1);
 const trigger=useRef(null),dialog=useRef(null),stage=useRef(null),closeRef=useRef(null),pinch=useRef(null),pointers=useRef(new Map()),drag=useRef(null);
 const [position,setPosition]=useState({x:0,y:0});
 const sr=lang==="sr";
 const zoomLabel=notesMode?(sr?"Uvećaj note parfema":"Enlarge fragrance notes"):(sr?"Uvećaj fotografiju":"Enlarge image");
 const transform={transform:"translate("+position.x+"px,"+position.y+"px) scale("+scale+")"};
 function changeScale(next){setScale(clamp(next));if(next<=1)setPosition({x:0,y:0});}
 function close(){setOpen(false);}
 useEffect(()=>{
   if(!open)return;
   const body=document.body,prev=body.style.overflow;
   body.style.overflow="hidden";closeRef.current?.focus();
   const key=e=>{
     if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();setOpen(false);}
     if(e.key==="Tab"){
       const controls=Array.from(dialog.current?.querySelectorAll("button:not(:disabled)")||[]);
       if(!controls.length)return;
       if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus();}
       else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus();}
     }
   };
   window.addEventListener("keydown",key,true);
   return()=>{body.style.overflow=prev;window.removeEventListener("keydown",key,true);trigger.current?.focus({preventScroll:true});pointers.current.clear();pinch.current=null;drag.current=null;};
 },[open]);
 useEffect(()=>{
   if(!open)return;
   const node=stage.current;
   const wheel=e=>{e.preventDefault();setScale(s=>{const n=clamp(s+(e.deltaY<0?.25:-.25));return n;});};
   node?.addEventListener("wheel",wheel,{passive:false});
   return()=>node?.removeEventListener("wheel",wheel);
 },[open]);
 useEffect(()=>{if(scale===1)setPosition({x:0,y:0});},[scale]);
 function down(e){
   if(e.pointerType==="mouse"&&e.button!==0)return;
   e.currentTarget.setPointerCapture(e.pointerId);
   pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const points=[...pointers.current.values()];
   if(points.length===2){pinch.current={distance:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y),scale};drag.current=null;}
   else if(points.length===1)drag.current={x:e.clientX,y:e.clientY,position};
 }
 function move(e){
   if(!pointers.current.has(e.pointerId))return;
   pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const points=[...pointers.current.values()];
   if(points.length===2&&pinch.current?.distance>0){changeScale(pinch.current.scale*Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y)/pinch.current.distance);}
   else if(points.length===1&&drag.current&&scale>1){
     const rect=stage.current.getBoundingClientRect(),limitX=rect.width*(scale-1)/2,limitY=rect.height*(scale-1)/2;
     const bound=(n,l)=>Math.max(-l,Math.min(l,n));
     setPosition({x:bound(drag.current.position.x+e.clientX-drag.current.x,limitX),y:bound(drag.current.position.y+e.clientY-drag.current.y,limitY)});
   }
 }
 function up(e){pointers.current.delete(e.pointerId);pinch.current=null;drag.current=null;}
 return <>
   <button ref={trigger} type="button" data-product-image-zoom className={"pn-image-zoom-trigger"+(discount?" has-sale":"")} aria-label={zoomLabel} title={zoomLabel} onTouchStart={e=>e.stopPropagation()} onTouchMove={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setScale(1);setPosition({x:0,y:0});setOpen(true);}}>
     <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6M10.5 7.5v6"/></svg>
   </button>
   {open&&createPortal(<div className="pn-image-zoom-overlay" ref={dialog} role="dialog" aria-modal="true" aria-label={product.name+(notesMode?" — The Note Map":"")} onTouchStart={e=>e.stopPropagation()} onTouchMove={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()} onTouchCancel={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget)close();}}>
     <div className="pn-image-zoom-toolbar">
       <span>{product.name}{notesMode?" · THE NOTE MAP":""}</span>
       <div className="pn-image-zoom-actions">
         <button type="button" disabled={scale<=1} onClick={()=>changeScale(scale-.5)} aria-label={sr?"Smanji":"Zoom out"}>−</button>
         <button type="button" onClick={()=>changeScale(1)} aria-label={sr?"Vrati veličinu":"Reset zoom"}>{Math.round(scale*100)}%</button>
         <button type="button" disabled={scale>=4} onClick={()=>changeScale(scale+.5)} aria-label={sr?"Uvećaj":"Zoom in"}>+</button>
         <button ref={closeRef} type="button" onClick={close} aria-label={sr?"Zatvori":"Close"}>×</button>
       </div>
     </div>
     <div ref={stage} className={"pn-image-zoom-stage"+(notesMode?" pn-note-zoom-stage":"")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onDoubleClick={()=>changeScale(scale>1?1:2)}>
       {notesMode ? <div className="pn-note-zoom-content" style={transform}><TheNoteMap notes={product.noteMap} lang={lang} open /></div> : <img draggable={false} src={productDisplayImage(product)} alt={product.name} onError={e=>fallbackProductImage(e,product)} style={transform}/> }
     </div>
   </div>,document.body)}
 </>;
}
