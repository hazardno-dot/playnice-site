import {preloadInitialPdp,takeInitialPdp,requestConnections} from "./connectionRequest";
describe("initial PDP connection request",()=>{
 const original=global.fetch;
 beforeEach(()=>{takeInitialPdp("pdp","reset");global.fetch=jest.fn().mockResolvedValue({ok:true,json:async()=>({placement:"pdp",connections:[]})});});
 afterEach(()=>{global.fetch=original;});
 test("does not request on non-product routes",()=>{preloadInitialPdp("/shop");expect(global.fetch).not.toHaveBeenCalled();});
 test("starts early and consumes only once",async()=>{preloadInitialPdp("/product/sospiro-il-padrino");expect(global.fetch).toHaveBeenCalledTimes(1);expect(global.fetch.mock.calls[0][0]).toBe("/api/global-voices-connections?product=sospiro-il-padrino");expect(global.fetch.mock.calls[0][1].cache).toBe("no-store");expect(await takeInitialPdp("pdp","sospiro-il-padrino")).toEqual({placement:"pdp",connections:[]});expect(takeInitialPdp("pdp","sospiro-il-padrino")).toBeNull();});
 test("never reuses a different product",async()=>{preloadInitialPdp("/product/one");expect(takeInitialPdp("pdp","two")).toBeNull();await requestConnections("pdp","two");expect(global.fetch).toHaveBeenCalledTimes(2);});
 test("rejects unsuccessful response",async()=>{global.fetch.mockResolvedValueOnce({ok:false});await expect(requestConnections("pdp","one")).rejects.toThrow("Unavailable");});
});
