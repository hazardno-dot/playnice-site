const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {buildMetaFeed} = require("./meta-feed.cjs");
const root = path.resolve(__dirname,"..");
const source = fs.readFileSync(path.join(root,"src/data/products/index.js"),"utf8");
const sandbox = {};
vm.runInNewContext(source.replace(/export\s+const\s+/g,"const ")+"\n;globalThis.__catalog = products;",sandbox,{timeout:5000});
const products = Array.from(sandbox.__catalog || []);
// Validate the entire catalog on every build. Publish only a preview draft:
// no live stock source is connected yet and no production feed is authorized.
const csv = buildMetaFeed(products);
if (process.env.VERCEL_ENV === "preview") {
  fs.writeFileSync(path.join(root,"build","meta-catalog-draft.csv"),csv);
}
console.log("Meta feed: validated "+products.length+" products; preview draft only; availability unverified.");
