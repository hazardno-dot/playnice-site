import assert from "node:assert/strict";
import fs from "node:fs";
import { ACTIVE_MODULE_KEY, restoreActiveModule, rememberActiveModule } from "../src/activeModulePersistence.mjs";

const shell = fs.readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
const managers = fs.readFileSync(new URL("../src/ControlCenterManagers.jsx", import.meta.url), "utf8");
const navBlock = shell.split("const NAV = [")[1].split("const PRIMARY_NAV = [")[0];
const groupsBlock = shell.split("const PRIMARY_NAV = [")[1].split("const MODULE_META =")[0];
const names = [...navBlock.matchAll(/name: "([^"]+)"/g)].map(match => match[1]);
const groups = [...groupsBlock.matchAll(/name: "([^"]+)", modules: \[([^\]]+)\]/g)].map(match => ({
  name: match[1], modules: JSON.parse("[" + match[2] + "]")
}));
const navigation = [{ items: names.map(name => ({ name })) }];
assert.ok(names.includes("Global Voices") && names.includes("Inbox"));
assert.deepEqual(new Set(groups.flatMap(group => group.modules)), new Set(names));
assert.ok(shell.includes("restoreActiveModule(()=>window.sessionStorage,NAV,PRIMARY_NAV)"));
assert.ok(shell.includes("rememberActiveModule(()=>window.sessionStorage,active)"));
assert.ok(!managers.includes("restoreTarget"), "Legacy synthetic-click restoration must not compete with state.");

const makeStorage = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
const first = makeStorage();
const second = makeStorage();
const read = () => restoreActiveModule(() => first, navigation, groups);
assert.equal(read(), "Overview");
for (const name of names) {
  rememberActiveModule(() => first, name);
  assert.equal(read(), name, "Refresh must restore " + name);
}
for (const group of groups) {
  first.setItem(ACTIVE_MODULE_KEY, group.name);
  assert.equal(read(), names.includes(group.name) ? group.name : group.modules[0]);
}
first.setItem(ACTIVE_MODULE_KEY, "removed-module");
assert.equal(read(), "Overview");
rememberActiveModule(() => first, "Global Voices");
assert.equal(restoreActiveModule(() => second, navigation, groups), "Overview");
const blocked = () => { throw new Error("Storage unavailable"); };
assert.equal(restoreActiveModule(blocked, navigation, groups), "Overview");
assert.doesNotThrow(() => rememberActiveModule(blocked, "Orders"));
console.log("PASS  Active module refresh restoration for all " + names.length + " navigation modules, legacy groups, isolated tabs and unavailable storage");
