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
  const owned=[];
  const set=(selector,tag,attrs,valueAttr,value)=>{
   let node=head.querySelector(selector);
   if(!node){node=document.createElement(tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);head.appendChild(node);}
   node.setAttribute(valueAttr,value);
  };
  if(seo){
   document.title=seo.title;
   set('link[rel="canonical"]',"link",{rel:"canonical"},"href",seo.canonical);
   set('meta[name="description"]',"meta",{name:"description"},"content",seo.description);
   for(const [key,value] of Object.entries({title:seo.title,description:seo.description,url:seo.canonical,type:"article"}))set('meta[property="og:'+key+'"]',"meta",{property:"og:"+key},"content",value);
   for(const [key,value] of Object.entries({title:seo.title,description:seo.description}))set('meta[name="twitter:'+key+'"]',"meta",{name:"twitter:"+key},"content",value);
   for(const alternate of seo.alternates){const node=document.createElement("link");node.rel="alternate";node.hreflang=alternate.language;node.href=alternate.url;head.appendChild(node);owned.push(node);}
   const node=document.createElement("script");node.type="application/ld+json";node.textContent=JSON.stringify(seo.schema);head.appendChild(node);owned.push(node);
  }
  else {
   document.title="Share Your Art | PlayNice";
   set('meta[name="description"]',"meta",{name:"description"},"content","Article unavailable or loading.");
   set('link[rel="canonical"]',"link",{rel:"canonical"},"href",base+artUrl(...routeKey.split(":")));
   for(const [key,value] of Object.entries({title:"Share Your Art | PlayNice",description:"Article unavailable or loading.",url:base+artUrl(...routeKey.split(":")),type:"website"}))set('meta[property="og:'+key+'"]',"meta",{property:"og:"+key},"content",value);
   for(const [key,value] of Object.entries({title:"Share Your Art | PlayNice",description:"Article unavailable or loading."}))set('meta[name="twitter:'+key+'"]',"meta",{name:"twitter:"+key},"content",value);
  }
  return()=>{for(const node of owned)node.remove();};
 },[article,variants,base,routeKey]);
}
