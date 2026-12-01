import {productDisplayImage,fallbackProductImage,productZoomImage,fallbackZoomImage} from "./signatureMedia";
jest.mock("./signatureMedia.generated.json",()=>["test-blue"]);
test("uses only known signature pairs and leaves originals intact",()=>{
 const product={slug:"test-blue",image:"/products/test-blue.png"};
 expect(productDisplayImage(product)).toBe("/products/signature/test-blue.webp");
 expect(productDisplayImage(product,{thumbnail:true})).toBe("/products/signature/thumbs/test-blue.webp");
 expect(product.image).toBe("/products/test-blue.png");
 expect(productDisplayImage({slug:"missing",image:"/products/missing.png"})).toBe("/products/missing.png");
 expect(productDisplayImage({slug:"missing",image:"/products/missing.png"},{thumbnail:true,originalThumbnail:"/products/thumbs/missing.webp"})).toBe("/products/thumbs/missing.webp");
});
test("failed signature falls back without looping",()=>{
 const img=document.createElement("img");img.setAttribute("src","/products/signature/thumbs/test-blue.webp");
 const p={image:"/products/test-blue.png"},thumb="/products/thumbs/test-blue.webp";
 fallbackProductImage({currentTarget:img},p,thumb);expect(img.getAttribute("src")).toBe(thumb);
 fallbackProductImage({currentTarget:img},p,thumb);expect(img.getAttribute("src")).toBe(p.image);
 fallbackProductImage({currentTarget:img},p,thumb);expect(img.getAttribute("src")).toBe(p.image);
});

jest.mock("./signatureHd.generated.json",()=>["test-blue"]);
test("HD is isolated to zoom and falls back to standard then original",()=>{const p={slug:"test-blue",image:"/products/test-blue.png"};expect(productZoomImage(p)).toBe("/products/signature/hd/test-blue.webp");expect(productDisplayImage(p)).toBe("/products/signature/test-blue.webp");expect(productZoomImage({slug:"missing",image:"/products/missing.png"})).toBe("/products/missing.png");const img=document.createElement("img");img.setAttribute("src",productZoomImage(p));fallbackZoomImage({currentTarget:img},p);expect(img.getAttribute("src")).toBe(productDisplayImage(p));fallbackZoomImage({currentTarget:img},p);expect(img.getAttribute("src")).toBe(p.image);});
