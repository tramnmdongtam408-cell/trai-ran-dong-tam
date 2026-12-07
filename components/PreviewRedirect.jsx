'use client';
import {useEffect} from 'react';
import {base,siteUrl} from '../lib/paths.mjs';
import {browserPreviewStorage,subscribePreview} from '../lib/preview-store.mjs';
import {previewUrl} from '../lib/preview-view.mjs';
// A saved sandbox also follows visitors opening the ordinary GitHub Pages URL.
export default function PreviewRedirect({path}){
  useEffect(()=>{
    if(!base||window.location.pathname===siteUrl('/website-preview/'))return;
    let alive=true;
    async function check(){try{const saved=await browserPreviewStorage().read();if(alive&&saved?.version===1&&saved.data){const url=new URL(window.location.href);window.location.replace(previewUrl(path,url.searchParams.get('q')||'')+url.hash);}}catch{}}
    check();const unsubscribe=subscribePreview(check);return()=>{alive=false;unsubscribe();};
  },[path]);
  return null;
}
