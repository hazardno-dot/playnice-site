import {cachedRoute} from "./useGlobalVoicesProfiles";
const directory={loadState:"ready",portraitsEnabled:true,indexingEnabled:true,profiles:[{id:"a"},{id:"b"}]};
test("reuse directory and known public portrait, not unknown or disabled profiles",()=>{
 expect(cachedRoute(directory,"")).toBe(directory);
 expect(cachedRoute(directory,"b")).toMatchObject({profiles:[{id:"b"}],indexingEnabled:false});
 expect(cachedRoute(directory,"private")).toBeNull();
 expect(cachedRoute({...directory,portraitsEnabled:false},"b")).toBeNull();
 expect(cachedRoute({...directory,loadState:"error"},"")).toBeNull();
});
