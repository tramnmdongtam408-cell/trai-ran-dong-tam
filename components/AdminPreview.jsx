'use client';
import {useRef} from 'react';
import {createPreviewAPI} from '../lib/preview-store.mjs';
import CMS from './CMS';
export default function AdminPreview({initialData,initialSection="products"}){
  const api=useRef(null);
  if(!api.current)api.current=createPreviewAPI(initialData);
  return <CMS api={api.current} account={{login:'Preview',name:'Dùng thử'}} onLogout={async()=>window.location.reload()} previewMode initialSection={initialSection}/>;
}
