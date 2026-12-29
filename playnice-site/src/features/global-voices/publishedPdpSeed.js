import manifest from "./publishedPdpManifest.json";
import pdpManifestGate from "./pdpManifestGate.cjs";
const {seedFor,gatePdpRows}=pdpManifestGate;
// Deployment-authorized visuals only; no URLs, no private metadata.
export function publishedPdpSeed(slug,source=manifest){return seedFor(slug,source);}
export function validatedPdpRows(slug,rows,source=manifest){return gatePdpRows(slug,rows,source);}
