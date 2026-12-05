import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
import {orderedProducts,moveProduct} from '../lib/product-order.mjs';
import {managedDocument} from '../lib/collections.mjs';
import {validateContent} from '../lib/model.mjs';
import {content} from '../lib/content.mjs';
const product=(id,extra={})=>({id,title:id,path:`/san-pham/${id}/`,kind:'product',section:'products',categories:['p'],status:'published',date:'2026-11-21',body:'',...extra});
const fixture=()=>({categories:[{id:'p',name:'Sản phẩm',section:'products',kind:'product',path:'/danh-muc-san-pham/thuoc/'}],documents:[product('a'),product('b'),product('draft',{status:'draft'}),product('deleted',{deletedAt:'2026-11-22',status:'draft'}),product('news',{kind:'post',section:'news',categories:[]})]});
test('moving products persists a complete sequence, includes drafts and leaves other content intact',()=>{
 const data=fixture();const next=moveProduct(data,'b',-1);
 assert.deepEqual(orderedProducts(next).map(d=>d.id),['b','a','draft']);
 assert.deepEqual(orderedProducts(next).map(d=>d.productOrder),[0,1,2]);
 assert.equal(next.documents.find(d=>d.id==='news'),data.documents.find(d=>d.id==='news'));
 assert.equal(next.documents.find(d=>d.id==='deleted'),data.documents.find(d=>d.id==='deleted'));
 assert.equal(data.documents[0].productOrder,undefined);
 assert.equal(moveProduct(next,'b',-1),next);assert.equal(moveProduct(next,'draft',1),next);
 assert.deepEqual(orderedProducts(JSON.parse(JSON.stringify(next))).map(d=>d.id),['b','a','draft']);
});
test('saved product order overrides dates on both root and category pages without exposing drafts',()=>{
 const data=moveProduct(fixture(),'b',-1);data.documents.find(d=>d.id==='a').date='2026-12-05';
 for(const path of ['/san-pham/','/danh-muc-san-pham/thuoc/']){
  const html=managedDocument({path,title:'Sản phẩm',body:'',excerpt:''},{data,templates:{},cleanBody:s=>s,prefixHtml:s=>s});
  const $=load(html);assert.deepEqual($('.content-card h3 a').map((_,e)=>$(e).text()).get(),['b','a']);
 }
});
test('old content keeps the current date order until explicitly rearranged',()=>{
 const data=fixture();data.documents[1].date='2026-12-05';assert.deepEqual(orderedProducts(data).map(d=>d.id),['b','a','draft']);
});
test('CMS accepts valid saved ranks and rejects malformed ranks',()=>{
 for(const value of [-1,1.2,'1',null,Number.MAX_SAFE_INTEGER+1]){
  const data=structuredClone(content);data.documents.find(d=>d.kind==='product').productOrder=value;
  assert.throws(()=>validateContent(data),/Thứ tự sản phẩm/);
 }
 const data=structuredClone(content);data.documents.find(d=>d.kind==='product').productOrder=0;assert.equal(validateContent(data),data);
});
