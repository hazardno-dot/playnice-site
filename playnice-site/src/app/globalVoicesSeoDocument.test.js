const {parseRoute,model,renderHtml}=require("../../server/global-voices/seo-document");
test("strict routes",()=>{expect(parseRoute("art/story/en").language).toBe("en");expect(parseRoute("../private")).toBeNull();expect(parseRoute("art/story").kind).toBe("article-alias");});
test("missing publication has no model",()=>{expect(model(parseRoute("art/story/en"),[],[])).toBeNull();});
test("server article escapes text and JSON-LD",()=>{const a={slug:"story",language:"en",creator_id:"author",author_name:"Author",title:"</script><script>alert(1)</script>",body_text:"<img src=x onerror=alert(1)>",kind:"original"};const html=renderHtml(model(parseRoute("art/story/en"),[],[a]));expect(html).toContain("&lt;img");expect(html).not.toContain("<img src=x");expect(html).not.toContain("</script><script>alert");expect(html).toContain("noindex, follow");expect(html).toContain("/global-voices/art/story/en");});

test("directory lists names without portrait links when portraits disabled",()=>{const m=model(parseRoute(""),[{id:"author",name:"Author"}],[],false);expect(m.body).toContain("Author");expect(m.body).not.toContain('href="/global-voices/author"');});
