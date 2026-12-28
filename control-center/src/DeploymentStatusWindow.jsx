import React,{useEffect,useRef} from "react";
import "./deployment-status-window.css";
// Shared presentation only: each publishing module supplies its own verified status.
export default function DeploymentStatusWindow({open,onClose,title,eyebrow,children}){
 const ref=useRef(null);
 useEffect(()=>{const dialog=ref.current;if(!dialog)return;if(open&&!dialog.open)dialog.showModal();else if(!open&&dialog.open)dialog.close();return()=>{if(dialog.open)dialog.close();};},[open]);
 return <dialog ref={ref} className="cc-deployment-window" aria-label={title} onCancel={e=>{e.preventDefault();onClose();}}>
 <header className="cc-deployment-header"><div><small>{eyebrow}</small><h2>{title}</h2></div><button type="button" aria-label="Minimize deployment status" onClick={onClose}>−</button></header>
 {children}
 <footer className="cc-deployment-footer"><button type="button" onClick={onClose}>Minimize</button></footer>
 </dialog>;
}
