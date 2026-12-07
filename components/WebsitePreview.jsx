'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import DOMPurify from 'dompurify';
import SiteShell from './SiteShell';
import Home from './Home';
import VideoPlayer from './VideoPlayer';
import {createPreviewAPI,previewMedia,subscribePreview} from '../lib/preview-store.mjs';
import {publishedPreview,previewCollection,previewDestination,previewUrl} from '../lib/preview-view.mjs';
import {navigationFor,sectionFor} from '../lib/structure.mjs';
import {articleSource} from '../lib/article-source.mjs';
import {publishedVideos} from '../lib/video.mjs';
import {compareProductOrder} from '../lib/product-order.mjs';
import {siteUrl,fold} from '../lib/paths.mjs';

function Credit({doc}){const source=articleSource(doc);return source?<p className="nx-source-credit">Nguồn: {source.name}</p>:null;}
function EntryCard({doc,image}){
  const source=articleSource(doc),link={href:source?.url||siteUrl(doc.path),...(source?{target:'_blank',rel:'noopener noreferrer'}:{})};
  return <article className="content-card"><a {...link} className="card-image" tabIndex={-1} aria-hidden="true"><img src={image(doc.image)} alt="" width="1200" height="800" loading="lazy"/></a><div className="card-meta"><span>{doc.kind==='product'?'Sản phẩm Đồng Tâm':'Tin tức Đồng Tâm'}</span>{doc.kind==='post'&&<time dateTime={doc.date}>{doc.date?.split('-').reverse().join('/')}</time>}</div><h3><a {...link}>{doc.title}{source&&<span className="sr-only"> (mở bài gốc trong tab mới)</span>}</a></h3><Credit doc={doc}/></article>;
}
function Listing({items,image,title,initialQuery=''}){
  const [query,setQuery]=useState(initialQuery),[page,setPage]=useState(1);
  useEffect(()=>{setQuery(initialQuery);setPage(1);},[initialQuery]);
  const words=fold(query).trim().split(/\s+/).filter(Boolean),filtered=items.filter(d=>words.every(w=>fold(d.title+' '+(d.excerpt||'')).includes(w))),pages=Math.max(1,Math.ceil(filtered.length/12)),current=Math.min(page,pages);
  return <section className="section catalogue"><div className="container"><div className="catalogue-toolbar"><div><h2>{title}</h2><p>{filtered.length} nội dung đã xuất bản</p></div><label className="nx-preview-filter">Tìm trong chuyên mục<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/></label></div><div className="cards-grid three">{filtered.slice((current-1)*12,current*12).map(d=><EntryCard key={d.id} doc={d} image={image}/>)}</div>{!filtered.length&&<p>Chưa có nội dung phù hợp. Hãy kiểm tra trạng thái xuất bản và lưu bài trong admin dùng thử.</p>}{pages>1&&<nav className="nx-preview-pagination" aria-label="Phân trang">{Array.from({length:pages},(_,i)=><button key={i} type="button" aria-current={current===i+1?'page':undefined} onClick={()=>setPage(i+1)}>{i+1}</button>)}</nav>}</div></section>;
}
function Detail({doc,original,image}){
  const [fallback,setFallback]=useState('');
  useEffect(()=>{
    let stopped=false;setFallback('');
    if(original)fetch(siteUrl(original.path)).then(r=>r.ok?r.text():'').then(html=>{if(!stopped)setFallback(new DOMParser().parseFromString(html,'text/html').querySelector('.nx-content')?.innerHTML||'');}).catch(()=>{});
    return()=>{stopped=true;};
  },[original?.path]);
  const html=useMemo(()=>{
    if(!fallback)return '';
    const dom=new DOMParser().parseFromString(fallback,'text/html');
    const heading=dom.querySelector('h1');if(heading)heading.textContent=doc.title;
    const excerpt=dom.querySelector('.intro-description');if(excerpt)excerpt.textContent=doc.excerpt||'';
    dom.querySelectorAll('.nx-article-source,.nx-video-player,.nx-video-source').forEach(el=>el.remove());
    if(doc.body!==original?.body){let prose=dom.querySelector('.prose');if(!prose){prose=dom.createElement('article');prose.className='container prose';dom.body.append(prose);}prose.innerHTML=DOMPurify.sanitize(doc.body||'');}
    if(doc.image!==original?.image){const cover=dom.querySelector('.nx-entry-cover img');if(cover){if(doc.image)cover.setAttribute('src',image(doc.image));else cover.remove();}}
    dom.querySelectorAll('img[src]').forEach(img=>img.setAttribute('src',image(img.getAttribute('src'))));
    return DOMPurify.sanitize(dom.body.innerHTML);
  },[fallback,doc,original,image]);
  const source=articleSource(doc);
  return <div className="nx-content">{html?<div dangerouslySetInnerHTML={{__html:html}}/>:<><section className="page-intro"><div className="container"><h1>{doc.title}</h1><p className="intro-description">{doc.excerpt}</p></div></section><section className="section"><article className="container prose">{doc.image&&<img src={image(doc.image)} alt={doc.title} width="1200" height="800"/>}<div dangerouslySetInnerHTML={{__html:DOMPurify.sanitize((doc.body||'').replace(/src="([^"]+)"/g,(_,src)=>'src="'+image(src)+'"'))}}/></article></section></>}{doc.videoUrl&&<section className="section"><div className="container"><VideoPlayer doc={{...doc,image:image(doc.image)}}/></div></section>}{source&&<section className="section"><div className="container"><aside className="nx-article-source"><p>Nguồn: <strong>{source.name}</strong></p><a href={source.url} target="_blank" rel="noopener noreferrer">Đọc bài gốc ↗ (tab mới)</a></aside></div></section>}</div>;
}
export default function WebsitePreview({initialData,homeData}){
  const api=useRef(null),root=useRef(null);
  if(!api.current)api.current=createPreviewAPI(initialData);
  const [snapshot,setSnapshot]=useState(null),[error,setError]=useState(''),[location,setLocation]=useState({path:'/',query:''});
  useEffect(()=>{
    let alive=true;
    const read=()=>{const url=new URL(window.location.href);setLocation({path:url.searchParams.get('path')||'/',query:url.searchParams.get('q')||''});};
    async function refresh(){try{const saved=await api.current.snapshot();if(alive){setSnapshot(saved);setError('');}}catch(e){if(alive)setError(e.message);}}
    read();refresh();const unsubscribe=subscribePreview(refresh);
    window.addEventListener('popstate',read);window.addEventListener('focus',refresh);
    return()=>{alive=false;unsubscribe();window.removeEventListener('popstate',read);window.removeEventListener('focus',refresh);};
  },[]);
  const published=useMemo(()=>snapshot?publishedPreview(snapshot.data):null,[snapshot]);
  const image=useMemo(()=>{const media=new Map(previewMedia(snapshot?.media).map(m=>[m.path,m.preview]));return path=>media.get(path)||siteUrl(path||'/assets/fallback.svg');},[snapshot]);
  function navigate(destination){const url=previewUrl(destination.path,destination.query)+destination.hash;history.pushState(null,'',url);setLocation({path:destination.path,query:destination.query});window.scrollTo({top:0,behavior:'instant'});if(destination.hash)requestAnimationFrame(()=>document.getElementById(destination.hash.slice(1))?.scrollIntoView());}
  useEffect(()=>{
    if(!root.current||!published)return;
    function rewrite(){
      root.current.querySelectorAll('a[href]').forEach(anchor=>{
        const href=anchor.getAttribute('href');if(!href||href.startsWith('#'))return;
        const destination=previewDestination(href,window.location.origin);if(!destination)return;
        const source=articleSource(published.documents.find(d=>d.path===destination.path));
        if(source){anchor.href=source.url;anchor.target='_blank';anchor.rel='noopener noreferrer';}
        else anchor.href=previewUrl(destination.path,destination.query)+destination.hash;
      });
    }
    rewrite();const observer=new MutationObserver(rewrite);observer.observe(root.current,{childList:true,subtree:true});return()=>observer.disconnect();
  },[published,location]);
  function click(e){
    const anchor=e.target.closest('a[href]');if(!anchor||anchor.target==='_blank'||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const href=anchor.getAttribute('href');if(!href||href.startsWith('#'))return;
    const destination=previewDestination(href,window.location.origin);if(destination){e.preventDefault();navigate(destination);}
  }
  function submit(e){const destination=previewDestination(e.target.action,window.location.origin);if(destination?.path==='/tim-kiem/'){e.preventDefault();navigate({...destination,query:String(new FormData(e.target).get('q')||'')});}}
  const doc=published?.documents.find(d=>d.path===location.path),items=published?previewCollection(location.path,published):null;
  const home=published&&{...published,settings:{...published.settings,slides:published.settings.slides.map(s=>({...s,image:image(s.image),mobile:s.mobile?image(s.mobile):undefined}))},documents:published.documents.map(d=>({...d,image:image(d.image)}))};
  let page;
  if(published){
    if(location.path==='/')page=<Home settings={home.settings} news={home.documents.filter(d=>d.kind==='post'&&sectionFor(d,home.categories)==='news').sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,3)} videos={publishedVideos(home).slice(0,3)} products={home.documents.filter(d=>d.kind==='product'&&d.featured).sort(compareProductOrder).slice(0,4)} categories={home.categories} animals={homeData.animals.filter(a=>!snapshot.data.documents.some(d=>d.path===a.path&&(d.status!=='published'||d.deletedAt))).map(a=>home.documents.find(d=>d.path===a.path)||a)} faq={DOMPurify.sanitize(homeData.faq)}/>;
    else if(location.path==='/tim-kiem/')page=<><section className="page-intro"><div className="container"><h1>Tìm kiếm</h1></div></section><Listing key={location.path} items={published.documents} image={image} initialQuery={location.query} title="Kết quả tìm kiếm"/></>;
    else if(items!==null)page=<><section className="page-intro"><div className="container"><h1>{doc?.title||'Danh mục'}</h1><p className="intro-description">{doc?.excerpt}</p></div></section><Listing key={location.path} items={items} image={image} title={doc?.title||'Nội dung'}/></>;
    else if(doc)page=<Detail key={doc.path} doc={doc} original={initialData.documents.find(d=>d.path===doc.path)} image={image}/>;
    else page=<section className="section"><div className="container"><h1>Chưa có nội dung đã xuất bản.</h1><p>Kiểm tra trạng thái bài viết và bấm Lưu thay đổi trong admin dùng thử.</p><a href={previewUrl('/')}>Về trang chủ dùng thử</a></div></section>;
  }
  return <><aside className="nx-preview-bar"><div><strong>Website dùng thử</strong><span>Dùng dữ liệu đã lưu trên trình duyệt này. Website thật không thay đổi.{snapshot?.savedAt?' Lưu lúc '+new Date(snapshot.savedAt).toLocaleTimeString('vi-VN'):''}</span></div><a href={siteUrl('/admin-preview/news/')}>Về admin dùng thử</a></aside>{error?<section className="section"><div className="container"><h1>Chưa tải được dữ liệu dùng thử</h1><p role="alert">{error}</p></div></section>:!published?<section className="section"><div className="container"><h1>Đang tải website dùng thử…</h1></div></section>:<div ref={root} onClickCapture={click} onSubmitCapture={submit}><SiteShell settings={published.settings} navigation={navigationFor(published)} logo={homeData.logo} path={location.path} activeSection={doc?sectionFor(doc,published.categories):'home'}>{page}</SiteShell></div>}</>;
}
