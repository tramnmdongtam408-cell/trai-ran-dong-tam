import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
import {articleSource,sourceHtml} from '../lib/article-source.mjs';
import {content,prefixHtml,renderDocument,escape} from '../lib/content.mjs';
import {validateContent} from '../lib/model.mjs';
test('article sources accept HTTPS and reject executable URLs and credentials',()=>{
 for(const sourceUrl of ['javascript:alert(1)','//example.com/','http://example.com/','https://user:pass@example.com/'])assert.equal(articleSource({kind:'post',sourceUrl}),null);
 assert.deepEqual(articleSource({kind:'post',sourceUrl:'https://www.example.com/a'}),{url:'https://www.example.com/a',name:'example.com'});
 assert.equal(articleSource({kind:'product',sourceUrl:'https://example.com/'}),null);
});
test('source callout escapes names and URLs and opens safely in a new tab',()=>{
 const $=load(sourceHtml({kind:'post',sourceUrl:'https://example.com/?x=1&y=2',sourceName:'<img onerror=alert(1)>'},escape));
 assert.equal($('img').length,0);assert.equal($('a').attr('target'),'_blank');assert.equal($('a').attr('rel'),'noopener noreferrer');assert.equal($('strong').text(),'<img onerror=alert(1)>');
});
test('cards keep their local entry but link to the original with visible attribution',()=>{
 const doc=content.documents.find(d=>d.kind==='post'&&d.status==='published');
 const before={...doc};Object.assign(doc,{sourceUrl:'https://example.com/article',sourceName:'Báo thử'});
 try{
  const $=load(prefixHtml(`<article class="content-card"><a class="card-image" href="${doc.path}">Ảnh</a><h3><a href="${doc.path}">Tin</a></h3></article>`));
  assert.equal($('h3 a').attr('href'),'https://example.com/article');assert.equal($('.card-image').attr('target'),'_blank');assert.equal($('.nx-source-credit').text(),'Nguồn: Báo thử');
  const detail=load(renderDocument(doc));assert.equal(detail('.nx-article-source a').attr('href'),'https://example.com/article');
 }finally{for(const key of Object.keys(doc))delete doc[key];Object.assign(doc,before);}
});
test('source fields are optional and malformed saved values are rejected',()=>{
 assert.equal(validateContent(content),content);
 for(const value of ['javascript:alert(1)','https://user@example.com/',true]){const data=structuredClone(content);const doc=data.documents.find(d=>d.kind==='post');doc.sourceUrl=value;assert.throws(()=>validateContent(data),/Nguồn bài viết/);}
 const data=structuredClone(content);data.documents.find(d=>d.kind==='post').sourceName='x'.repeat(161);assert.throws(()=>validateContent(data),/Tên nguồn/);
});
