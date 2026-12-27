const {parseRoute,model,renderHtml}=require("../../server/global-voices/seo-document");
test("strict routes",()=>{expect(parseRoute("art/story/en").language).toBe("en");expect(parseRoute("../private")).toBeNull();expect(parseRoute("art/story").kind).toBe("article-alias");});
test("missing publication has no model",()=>{expect(model(parseRoute("art/story/en"),[],[])).toBeNull();});
test("server article escapes text and JSON-LD",()=>{const a={slug:"story",language:"en",creator_id:"author",author_name:"Author",title:"</script><script>alert(1)</script>",body_text:"<img src=x onerror=alert(1)>",kind:"original"};const html=renderHtml(model(parseRoute("art/story/en"),[],[a]));expect(html).toContain("&lt;img");expect(html).not.toContain("<img src=x");expect(html).not.toContain("</script><script>alert");expect(html).toContain("noindex, follow");expect(html).toContain("/global-voices/art/story/en");});

test("directory lists names without portrait links when portraits disabled",()=>{const m=model(parseRoute(""),[{id:"author",name:"Author"}],[],false);expect(m.body).toContain("Author");expect(m.body).not.toContain('href="/global-voices/author"');});

const editorialCopy=require("../features/global-voices/editorialCopy.json");
test("directory server HTML includes all approved English editorial paragraphs",()=>{
 const m=model(parseRoute(""),[],[],false);
 for(const section of [editorialCopy.en.manifesto,editorialCopy.en.share]){
  expect(m.body).toContain(section.title);
  for(const paragraph of section.body.split(/\n\s*\n/)){
   expect(m.body).toContain(paragraph.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"));
  }
 }
 expect(renderHtml(m)).toContain("noindex, follow");
});
test("editorial copy has complete bilingual sections",()=>{
 for(const language of ["en","sr"]){
  for(const section of ["manifesto","share"]){
   expect(editorialCopy[language][section].title.length).toBeGreaterThan(0);
   expect(editorialCopy[language][section].body.split(/\n\s*\n/).length).toBeGreaterThan(8);
  }
 }
});
test("portrait editorial fields are escaped and legacy portraits remain renderable",()=>{
 const route=parseRoute("author");
 const row={id:"author",name:"Author",profile:{bio:{en:"Legacy biography"}}};
 expect(model(route,[row]).body).toContain("Legacy biography");
 row.profile.editorialTitle={en:"<script>title</script>"};
 row.profile.openingThought={en:"<img src=x>"};
 const html=renderHtml(model(route,[row]));
 expect(html).toContain("&lt;script&gt;title");
 expect(html).toContain("&lt;img src=x&gt;");
 expect(html).not.toContain("<script>title");
 expect(html).not.toContain("<img src=x>");
});
