export function articleSource(doc){
  if(doc?.kind!=='post'||!doc.sourceUrl)return null;
  try{
    const url=new URL(doc.sourceUrl);
    if(url.protocol!=='https:'||url.username||url.password)return null;
    return {url:url.href,name:doc.sourceName?.trim()||url.hostname.replace(/^www\./,'')};
  }catch{return null;}
}
export function sourceHtml(doc,escape){
  const source=articleSource(doc);if(!source)return '';
  return `<aside class="nx-article-source"><p>Nguồn: <strong>${escape(source.name)}</strong></p><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">Đọc bài gốc <span aria-hidden="true">↗</span><span class="sr-only"> (mở trong tab mới)</span></a></aside>`;
}
