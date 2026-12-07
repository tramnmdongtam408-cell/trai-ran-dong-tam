import {base,siteUrl} from './paths.mjs';
import {collectionFor,sectionFor} from './structure.mjs';
import {compareProductOrder} from './product-order.mjs';
export function publishedPreview(data){return {...data,documents:data.documents.filter(d=>d.status==='published'&&!d.deletedAt)};}
export function previewCollection(path,data){
  const published=publishedPreview(data),items=collectionFor(path,published);
  if(items===null)return null;
  return items.sort(items.every(d=>sectionFor(d,data.categories)==='products')?compareProductOrder:(a,b)=>(b.date||'').localeCompare(a.date||''));
}
export function previewUrl(path='/',query=''){
  const params=new URLSearchParams({path});if(query)params.set('q',query);
  return siteUrl('/website-preview/')+'?'+params.toString();
}
export function previewDestination(href,origin){
  try{
    const url=new URL(href,origin);
    if(url.origin!==origin)return null;
    if(base&&url.pathname!==base&&!url.pathname.startsWith(base+'/'))return null;
    const path=url.pathname.slice(base.length)||'/';
    if(path==='/website-preview/')return {path:url.searchParams.get('path')||'/',query:url.searchParams.get('q')||'',hash:url.hash};
    if(/^\/(assets|_next|api|admin|admin-preview)(\/|$)/.test(path)||/\.[a-z0-9]+$/i.test(path))return null;
    return {path,query:url.searchParams.get('q')||'',hash:url.hash};
  }catch{return null;}
}
