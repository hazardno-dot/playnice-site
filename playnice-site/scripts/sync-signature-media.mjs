import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const dir=path.join(root,"public/products/signature");
const names=fs.existsSync(dir)?fs.readdirSync(dir).filter(n=>/^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(n)&&fs.statSync(path.join(dir,n)).isFile()&&fs.existsSync(path.join(dir,"thumbs",n))&&fs.statSync(path.join(dir,"thumbs",n)).isFile()).sort():[];
fs.writeFileSync(path.join(root,"src/features/product-media/signatureMedia.generated.json"),JSON.stringify(names.map(n=>n.slice(0,-5)),null,2)+"\n");
console.log("Signature media pairs:",names.length);
