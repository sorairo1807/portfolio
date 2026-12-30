// Copied to portfolio/functions/line-database/api/[[path]].js by prepare-site.mjs.
const workerOrigin='https://l-marketing-zero-api.l-marketing-zero-line-database.workers.dev';
const headers={'cache-control':'no-store','x-robots-tag':'noindex, nofollow, noarchive','x-content-type-options':'nosniff'};

export async function onRequest({request,params}){
  const assertion=request.headers.get('cf-access-jwt-assertion');
  if(!assertion)return Response.json({error:'Cloudflare Access authentication required'},{status:401,headers});
  const parts=Array.isArray(params.path)?params.path:[params.path];
  if(!parts.length||parts.some(part=>!part||!/^[A-Za-z0-9_-]+$/.test(part)))return Response.json({error:'not found'},{status:404,headers});
  const source=new URL(request.url);
  const target=new URL('/api/'+parts.join('/')+source.search,workerOrigin);
  const upstreamHeaders=new Headers({'cf-access-jwt-assertion':assertion,'origin':'https://srir.jp'});
  const contentType=request.headers.get('content-type');
  if(contentType)upstreamHeaders.set('content-type',contentType);
  const response=await fetch(target,{method:request.method,headers:upstreamHeaders,body:['GET','HEAD'].includes(request.method)?undefined:request.body,redirect:'manual'});
  if(response.status>=300&&response.status<400)return Response.json({error:'upstream redirect denied'},{status:502,headers});
  const outputHeaders=new Headers(headers);
  for(const name of ['content-type','content-disposition','content-length','content-security-policy']){
    const value=response.headers.get(name);if(value)outputHeaders.set(name,value);
  }
  return new Response(response.body,{status:response.status,headers:outputHeaders});
}
