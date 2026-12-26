import {useEffect} from "react";
import {artUrl} from "../../features/global-voices/artRoutes";
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
export function articleSeo(article,variants,base){
 if(!article)return null;
 const canonical=base+artUrl(article.slug,article.language);
 const description=clean(article.summary)||clean(article.body_text).slice(0,155);
 return {title:article.title+" | Share Your Art | PlayNice",description,canonical,language:article.language,alternates:variants.filter(v=>v.slug===article.slug).map(v=>({language:v.language,url:base+artUrl(v.slug,v.language)})),schema:{"@context":"https://schema.org","@type":"Article",headline:article.title,description,inLanguage:article.language,mainEntityOfPage:canonical,author:{"@type":"Person",name:article.author_name,url:base+"/global-voices/"+article.creator_id},publisher:{"@type":"Organization",name:"PlayNice",url:base},...(article.kind==="translation"&&article.translator_credit?{translator:{"@type":"Person",name:article.translator_credit}}:{})}};
}
// Keep indexing closed until the server-rendered SEO/sitemap launch integration is approved.
export const GV_INDEXING_READY=false;
export function useArticleSeo(article,variants,base,routeKey){
 useEffect(()=>{
  const seo=articleSeo(article,variants,base);
  const head=document.head;
  const snapshots=[];
  const owned=[];
  const set=(selector,tag,attrs,valueAttr,value)=>{
   let node=head.querySelector(selector);
   if(!node){node=document.createElement(tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);head.appendChild(node);owned.push(node);}
   else snapshots.push([node,valueAttr,node.getAttribute(valueAttr)]);
   node.setAttribute(valueAttr,value);
  };
  const oldTitle=document.title;
  if(seo){
   document.title=seo.title;
   set('link[rel="canonical"]',"link",{rel:"canonical"},"href",seo.canonical);
   set('meta[name="description"]',"meta",{name:"description"},"content",seo.description);
   for(const [key,value] of Object.entries({title:seo.title,description:seo.description,url:seo.canonical,type:"article"}))set('meta[property="og:'+key+'"]',"meta",{property:"og:"+key},"content",value);
   for(const [key,value] of Object.entries({title:seo.title,description:seo.description}))set('meta[name="twitter:'+key+'"]',"meta",{name:"twitter:"+key},"content",value);
   for(const alternate of seo.alternates){const node=document.createElement("link");node.rel="alternate";node.hreflang=alternate.language;node.href=alternate.url;head.appendChild(node);owned.push(node);}
   const node=document.createElement("script");node.type="application/ld+json";node.textContent=JSON.stringify(seo.schema);head.appendChild(node);owned.push(node);
  }
  set('meta[name="robots"]',"meta",{name:"robots"},"content",seo&&GV_INDEXING_READY?"index,follow":"noindex,follow");
  return()=>{for(const node of owned)node.remove();for(const [node,attr,old] of snapshots){if(old===null)node.removeAttribute(attr);else node.setAttribute(attr,old);}document.title=oldTitle;};
 },[article,variants,base,routeKey]);
}
