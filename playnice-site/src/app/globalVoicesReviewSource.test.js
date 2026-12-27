const {originalSource}=require("../features/global-voices/reviewSource.cjs");
test("accept original video URLs",()=>{
 expect(originalSource("https://www.youtube.com/watch?v=vX2fzJEKZtw","youtube")).toBeTruthy();
 expect(originalSource("https://youtu.be/vX2fzJEKZtw","youtube")).toBeTruthy();
 expect(originalSource("https://www.instagram.com/reel/ABC_123/","instagram")).toBeTruthy();
 expect(originalSource("https://www.tiktok.com/@creator/video/123456789","tiktok")).toBeTruthy();
});
test("reject profiles, redirect links, spoofed hosts and platform mismatches",()=>{
 for(const [url,platform] of [["https://youtube.com/@creator","youtube"],["https://youtube.com.evil.test/watch?v=vX2fzJEKZtw","youtube"],["https://www.youtube.com/watch?v=short","youtube"],["https://www.instagram.com/creator/","instagram"],["https://vm.tiktok.com/example","tiktok"],["https://www.youtube.com/watch?v=vX2fzJEKZtw","instagram"],["http://youtu.be/vX2fzJEKZtw","youtube"]])expect(originalSource(url,platform)).toBe("");
});
