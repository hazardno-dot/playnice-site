import {articleSeo,GV_INDEXING_READY} from "./globalVoicesSeo";
const original={slug:"story",language:"en",title:"A story",summary:"A summary",author_name:"Author",creator_id:"author",kind:"original"};
test("article canonical and available language alternates",()=>{const s=articleSeo(original,[original,{...original,language:"sr"},{...original,slug:"other"}],"https://www.playniceshop.me");expect(s.canonical).toBe("https://www.playniceshop.me/global-voices/art/story/en");expect(s.alternates.map(x=>x.language)).toEqual(["en","sr"]);expect(s.schema.author.name).toBe("Author");});
test("unavailable article has no metadata and indexing remains closed",()=>{expect(articleSeo(null,[],"https://www.playniceshop.me")).toBeNull();expect(GV_INDEXING_READY).toBe(false);});
test("translator credit is retained",()=>{expect(articleSeo({...original,kind:"translation",translator_credit:"Translator"},[],"https://www.playniceshop.me").schema.translator.name).toBe("Translator");});
