import { sectionFor } from './structure.mjs';

export function isProductEntry(doc,categories){
  return !doc.deletedAt&&['product','post','animal'].includes(doc.kind)&&sectionFor(doc,categories)==='products';
}
export function compareProductOrder(a,b){
  const rank=d=>Number.isSafeInteger(d.productOrder)&&d.productOrder>=0?d.productOrder:Number.MAX_SAFE_INTEGER;
  return rank(a)-rank(b)||(b.date||'').localeCompare(a.date||'');
}
export function orderedProducts(data){
  return data.documents.filter(d=>isProductEntry(d,data.categories)).sort(compareProductOrder);
}
// Reorder the complete list, including drafts, so filtering cannot silently move hidden entries.
export function moveProduct(data,id,direction){
  if(![-1,1].includes(direction))return data;
  const items=orderedProducts(data),from=items.findIndex(d=>d.id===id),to=from+direction;
  if(from<0||to<0||to>=items.length)return data;
  [items[from],items[to]]=[items[to],items[from]];
  const positions=new Map(items.map((d,i)=>[d.id,i]));
  return {...data,documents:data.documents.map(d=>positions.has(d.id)?{...d,productOrder:positions.get(d.id)}:d)};
}
