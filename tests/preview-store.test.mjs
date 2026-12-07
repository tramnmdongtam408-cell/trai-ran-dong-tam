import test from 'node:test';
import assert from 'node:assert/strict';
import {content} from '../lib/content.mjs';
import {createPreviewAPI,previewMedia} from '../lib/preview-store.mjs';
import {publishedPreview,previewCollection,previewDestination,previewUrl} from '../lib/preview-view.mjs';
import {articleSource} from '../lib/article-source.mjs';
import {moveProduct,orderedProducts} from '../lib/product-order.mjs';
const initial=()=>({...structuredClone(content),documents:content.documents.filter(d=>d.status==='published'&&!d.deletedAt).map(d=>structuredClone(d))});
function memory(){let value;return {read:async()=>structuredClone(value),write:async next=>{value=structuredClone(next);},clear:async()=>{value=undefined;}};}
const news=(id,status='published')=>({id,path:`/tin-tuc/${id}/`,title:id,kind:'post',section:'news',status,categories:[],body:'<p>Tin thử</p>',date:'2026-12-07',sourceUrl:'https://example.com/article',sourceName:'Báo thử',image:''});
test('admin save is visible to a fresh website reader and survives a new admin instance',async()=>{
 const baseline=initial(),store=memory(),admin=createPreviewAPI(baseline,store);
 const data=await admin.load();data.documents.unshift(news('entry-preview-published'),news('entry-preview-draft','draft'));
 await admin.publish(data);
 const website=createPreviewAPI(baseline,store),saved=await website.snapshot();
 assert(saved.data.documents.some(d=>d.id==='entry-preview-published'));
 assert(!publishedPreview(saved.data).documents.some(d=>d.id==='entry-preview-draft'));
 const list=previewCollection('/tin-tuc/',saved.data);
 assert(list.some(d=>d.id==='entry-preview-published'));assert(!list.some(d=>d.id==='entry-preview-draft'));
 assert.deepEqual(articleSource(list.find(d=>d.id==='entry-preview-published')),{url:'https://example.com/article',name:'Báo thử'});
 assert((await createPreviewAPI(baseline,store).load()).documents.some(d=>d.id==='entry-preview-published'));
 assert(!baseline.documents.some(d=>d.id==='entry-preview-published'));
});
test('new image bytes survive reopening and are shared with the website without blob URLs',async()=>{
 const store=memory(),baseline=initial(),admin=createPreviewAPI(baseline,store),data=await admin.load();
 const doc=news('entry-photo');doc.image='/assets/images/uploads/preview.webp';data.documents.unshift(doc);
 await admin.publish(data,[{asset:doc.image,name:'Ảnh dùng thử',base64:'aW1hZ2U=',preview:'blob:temporary'}]);
 const reader=createPreviewAPI(baseline,store),snapshot=await reader.snapshot(),media=await reader.media();
 assert.equal(snapshot.data.documents[0].image,doc.image);assert.equal(media[0].path,doc.image);assert.equal(media[0].preview,'data:image/webp;base64,aW1hZ2U=');
 assert(!JSON.stringify(snapshot).includes('blob:'));assert.deepEqual(previewMedia(snapshot.media),media);
});
test('later saves update the same website reader, persist sorting and exclude removed entries',async()=>{
 const store=memory(),baseline=initial(),admin=createPreviewAPI(baseline,store),reader=createPreviewAPI(baseline,store);
 let data=await admin.load();const products=orderedProducts(data);assert(products.length>1);
 data=moveProduct(data,products[1].id,-1);await admin.publish(data);
 assert.equal(previewCollection('/san-pham/',(await reader.snapshot()).data)[0].id,products[1].id);
 data.documents.push(news('entry-removed'));await admin.publish(data);
 assert(previewCollection('/tin-tuc/',(await reader.snapshot()).data).some(d=>d.id==='entry-removed'));
 data.documents.find(d=>d.id==='entry-removed').deletedAt=new Date().toISOString();await admin.publish(data);
 assert(!previewCollection('/tin-tuc/',(await reader.snapshot()).data).some(d=>d.id==='entry-removed'));
 await admin.reset();assert.deepEqual(await reader.load(),baseline);
});
test('storage failures propagate so the UI cannot claim a successful save',async()=>{
 const store={read:async()=>undefined,write:async()=>{throw Error('quota');}};
 await assert.rejects(createPreviewAPI(initial(),store).publish(initial()),/quota/);
});
test('preview navigation keeps local pages in the sandbox and leaves outside/admin/assets alone',()=>{
 const origin='https://preview.example';
 assert.deepEqual(previewDestination('/tin-tuc/?q=ran#news',origin),{path:'/tin-tuc/',query:'ran',hash:'#news'});
 assert.deepEqual(previewDestination(previewUrl('/tin-tuc/test/'),origin),{path:'/tin-tuc/test/',query:'',hash:''});
 for(const path of ['https://example.com/article','mailto:hello@example.com','/admin/','/admin-preview/news/','/assets/photo.webp'])assert.equal(previewDestination(path,origin),null);
});
