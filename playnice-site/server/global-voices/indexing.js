// Configuration release: activate the production-only indexing opt-in on deployment.
// One release policy for directory, public portraits and their sitemap.
// An explicit server-only opt-in is required; missing state fails closed.
// Guest articles remain noindex until their separate launch is approved.
function indexingAllowed(state,env=process.env){
 return env.GV_INDEXING_ENABLED==="true"&&env.VERCEL_ENV==="production"&&state?.master_enabled===true&&state.directory_enabled===true&&state.portraits_enabled===true;
}
module.exports={indexingAllowed};
