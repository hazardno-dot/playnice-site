export function signatureReleaseState(pr,statuses=[]){
 if(!pr.merged)return pr.state==="closed"?"closed":pr.draft?"draft":"open";
 const deploy=statuses.find(x=>x.context==="Vercel – playnice-site");
 if(!deploy)return "merged";
 if(deploy.state==="success"&&/deployment has completed/i.test(deploy.description||""))return "published";
 if(deploy.state==="failure"||deploy.state==="error")return "deployment-failed";
 if(deploy.state==="pending")return "deploying";
 return "merged";
}
