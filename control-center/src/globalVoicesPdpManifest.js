import {originalSource} from "@shop/features/global-voices/reviewSource.cjs";
import {products} from "@shop/data/products/index.js";
export async function exportPublishedPdpManifest(supabase){
 const flags=await supabase.from("gv_launch_control").select("master_enabled,portraits_enabled,pdp_enabled").eq("singleton",true).single();
 if(flags.error||!flags.data)throw Error("Launch configuration unavailable");
 const result={version:1,products:{}};
 if(!flags.data.master_enabled||!flags.data.portraits_enabled||!flags.data.pdp_enabled)return result;
 const profiles=await supabase.from("gv_creators").select("id,name").eq("editorial_status","published");
 if(profiles.error)throw profiles.error;
 const ext=await supabase.from("gv_public_pdp_sources").select("id,name");
 if(ext.error&&ext.error.code!=="PGRST205"&&ext.error.code!=="42P01")throw ext.error;
 const names=new Map([...profiles.data,...(ext.data||[])].map(p=>[p.id,p.name]));
 const catalog=new Set(products.map(p=>p.slug));
 for(let offset=0;;offset+=500){
  const q=await supabase.from("gv_fragrance_connections").select("id,creator_id,product_slug,source_url,platform,content_type,placement_type,editorial_priority,verified_at").eq("status","published").eq("show_pdp",true).not("verified_at","is",null).order("editorial_priority").order("id").range(offset,offset+499);
  if(q.error)throw q.error;
  for(const r of q.data){
   if(!names.has(r.creator_id)||!catalog.has(r.product_slug)||!originalSource(r.source_url,r.platform))continue;
   const list=result.products[r.product_slug]??(result.products[r.product_slug]=[]);
   if(list.length<3)list.push({id:r.id,creatorId:r.creator_id,creatorName:names.get(r.creator_id),productSlug:r.product_slug,platform:r.platform,contentType:r.content_type,placementType:r.placement_type});
  }
  if(q.data.length<500)break;
 }
 return result;
}
