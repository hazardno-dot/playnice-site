// Trusted build artifact only; never fetch a shell from a request-controlled host.
const fs=require("node:fs");
const path=require("node:path");
function integrateShell(shell,documentHtml){
 if(typeof shell!=="string"||!/<div\s+id=["']root["']\s*>\s*<\/div>/i.test(shell)||!/<script\b[^>]*\bsrc=["']\/?static\/js\//i.test(shell))throw Error("Invalid CRA shell");
 const head=documentHtml.match(/<head>([\s\S]*?)<\/head>/i)?.[1];
 const body=documentHtml.match(/<body>([\s\S]*?)<\/body>/i)?.[1];
 const language=documentHtml.match(/<html lang="([^"]+)"/i)?.[1];
 if(!head||!body||!language)throw Error("Invalid SEO document");
 // Preserve CRA scripts, styles, critical atmosphere and other non-SEO head content.
 const clean=shell.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi,"")
 .replace(/<meta\b(?=[^>]*\b(?:name|property)=["'](?:description|robots|keywords|og:[^"']+|twitter:[^"']+)["'])[^>]*>/gi,"")
 .replace(/<link\b(?=[^>]*\brel=["'](?:canonical|alternate)["'])[^>]*>/gi,"")
 .replace(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/gi,"")
 .replace(/<!-- HERO_PRELOAD_START -->[\s\S]*?<!-- HERO_PRELOAD_END -->/g,"")
 .replace(/<link\b(?=[^>]*\brel=["']preload["'])(?=[^>]*\bas=["']image["'])(?=[^>]*\bhref=["']\/hero\/)[^>]*>/gi,"");
 const meta=head.replace(/<meta\b[^>]*charset=[^>]*>/gi,"").replace(/<meta\b(?=[^>]*\bname=["']viewport["'])[^>]*>/gi,"");
 // Remove the fallback's JSON-LD/alternates when the SPA takes over; avoid duplicates.
 const ownedMeta=meta.replace(/<link rel="alternate"/g,'<link data-gv-server-seo="true" rel="alternate"').replace(/<script type="application\/ld\+json"/g,'<script data-gv-server-seo="true" type="application/ld+json"');
 const guard='<style id="pn-gv-first-paint">html.pn-gv-booting #root>main[data-pn-seo-fallback]{display:none}html.pn-gv-booting #root{min-height:100vh}html.pn-gv-booting:not([data-pn-sky="active"]){background:#0b0b0b}</style><script>(function(){var r=document.documentElement;r.classList.add("pn-gv-booting");setTimeout(function(){r.classList.remove("pn-gv-booting")},5000)})();</script>';
 return clean.replace(/<html\b[^>]*>/i,tag=>tag.replace(/\blang=["'][^"']*["']/i,'lang="'+language+'"'))
 .replace(/<\/head>/i,()=>ownedMeta+guard+"</head>")
 .replace(/<div\s+id=["']root["']\s*>\s*<\/div>/i,()=>'<div id="root">'+body.replace("<main>",'<main data-pn-seo-fallback>')+"</div>");
}
function readShell(){
 for(const file of [path.resolve(process.cwd(),"build/index.html"),path.resolve(__dirname,"../../build/index.html")]){
  try{return fs.readFileSync(file,"utf8");}catch(e){if(e.code!=="ENOENT")throw e;}
 }
 throw Error("CRA build shell unavailable");
}
module.exports={integrateShell,readShell};
