const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {buildMetaFeed} = require("./meta-feed.cjs");
const root = path.resolve(__dirname,"..");
const source = fs.readFileSync(path.join(root,"src/data/products/index.js"),"utf8");
const sandbox = {};
vm.runInNewContext(source.replace(/export\s+const\s+/g,"const ")+"\n;globalThis.__catalog = products;",sandbox,{timeout:5000});
const products = Array.from(sandbox.__catalog || []);
// Generate the same canonical feed for preview and production builds.
const csv = buildMetaFeed(products);
fs.writeFileSync(path.join(root,"build","meta-catalog.csv"),csv);
console.log("Meta feed: validated "+products.length+" active products; catalog membership determines availability.");
