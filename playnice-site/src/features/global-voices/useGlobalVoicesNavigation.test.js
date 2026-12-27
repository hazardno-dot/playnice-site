import { navigationEnabled } from "./useGlobalVoicesNavigation";
test("navigation is hidden unless the server explicitly enables the directory",()=>{
  for(const value of [null,undefined,{}, {enabled:false},{enabled:"true"},{enabled:1},{portraitsEnabled:true}])expect(navigationEnabled(value)).toBe(false);
  expect(navigationEnabled({enabled:true})).toBe(true);
});
