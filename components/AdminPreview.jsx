'use client';
import {useRef} from 'react';
import CMS from './CMS';
export default function AdminPreview({initialData,initialSection="products"}){
  const api=useRef(null);
  if(!api.current){
    let saved=structuredClone(initialData);
    api.current={load:async()=>structuredClone(saved),publish:async data=>{saved=structuredClone(data);return {sha:'preview'};}};
  }
  return <CMS api={api.current} account={{login:'Preview',name:'Dùng thử'}} onLogout={async()=>window.location.reload()} previewMode initialSection={initialSection}/>;
}
