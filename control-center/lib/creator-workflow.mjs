// Private editorial workflow preferences. These do not grant rights or change public RLS.
export const CAPABILITY_KEYS=Object.freeze(["reviews","portrait","outreach","guestArticles","archiveDiscovery"]);
export const LEGACY_CAPABILITIES=Object.freeze({reviews:true,portrait:true,outreach:true,guestArticles:true,archiveDiscovery:true});
export const NEW_CAPABILITIES=Object.freeze({reviews:true,portrait:false,outreach:false,guestArticles:false,archiveDiscovery:false});
export function creatorCapabilities(creator){
 const p=creator?.editorial_payload?.workflowCapabilities??creator?.workflowCapabilities;
 return Object.fromEntries(CAPABILITY_KEYS.map(k=>[k,typeof p?.[k]==="boolean"?p[k]:LEGACY_CAPABILITIES[k]]));
}
export const canSaveProfile=(draft)=>{
 if(!draft.name?.trim())return false;
 if(!["ready","published"].includes(draft.editorial_status))return true;
 return creatorCapabilities(draft).portrait&&["en","sr"].every(lang=>draft.editorial_payload?.bio?.[lang]?.trim()&&draft.editorial_payload?.focus?.[lang]?.trim());
};
