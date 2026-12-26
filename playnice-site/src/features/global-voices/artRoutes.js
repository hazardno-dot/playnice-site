const slugOk=s=>typeof s==="string"&&s.length<=140&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
const langOk=s=>typeof s==="string"&&s.length<=20&&/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(s);
export function artUrl(slug,language){return "/global-voices/art/"+encodeURIComponent(slug)+(language?"/"+encodeURIComponent(language):"");}
export function parseArtRoute(pathname="",search=""){
 const m=pathname.match(/^\/global-voices\/art\/([^/]+)(?:\/([^/]+))?\/?$/);
 if(m)return slugOk(m[1])&&(!m[2]||langOk(m[2]))?{slug:m[1],requestedLanguage:m[2]||""}:null;
 if(pathname!=="/global-voices"&&pathname!=="/global-voices/")return null;
 const p=new URLSearchParams(search),slug=p.get("art"),lang=p.get("artLang");
 return slugOk(slug)?{slug,requestedLanguage:langOk(lang)?lang:""}:null;
}
export function readArtRoute(){return typeof window==="undefined"?null:parseArtRoute(window.location.pathname,window.location.search);}
