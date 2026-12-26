import {artUrl,parseArtRoute} from "./artRoutes";
test("permanent article and language route",()=>{expect(parseArtRoute(artUrl("a-story","sr"))).toEqual({slug:"a-story",requestedLanguage:"sr"});});
test("legacy query route remains readable",()=>{expect(parseArtRoute("/global-voices","?art=a-story&artLang=en")).toEqual({slug:"a-story",requestedLanguage:"en"});});
test("reject invalid and unrelated routes",()=>{expect(parseArtRoute("/global-voices/art/a-story/INVALID")).toBeNull();expect(parseArtRoute("/shop","?art=a-story")).toBeNull();expect(parseArtRoute("/global-voices/daniel-rene")).toBeNull();});
