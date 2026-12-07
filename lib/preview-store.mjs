import {base} from './paths.mjs';
import {validateContent} from './model.mjs';

const namespace='dongtam-preview-v1:'+base;
const signal=namespace+':saved';
function database(){
  return new Promise((resolve,reject)=>{
    if(!globalThis.indexedDB){reject(new Error('Trình duyệt chưa cho phép lưu dữ liệu dùng thử. Hãy mở bằng cửa sổ trình duyệt thông thường.'));return;}
    const request=indexedDB.open(namespace,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('snapshots');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(new Error('Không mở được bộ nhớ dùng thử trên trình duyệt.'));
  });
}
async function transaction(mode,value){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('snapshots',mode),store=tx.objectStore('snapshots');
    const request=mode==='readonly'?store.get('current'):value===null?store.delete('current'):store.put(value,'current');
    tx.oncomplete=()=>{db.close();resolve(request.result);};
    tx.onerror=tx.onabort=()=>{db.close();reject(new Error('Chưa lưu được dữ liệu dùng thử. Bộ nhớ trình duyệt có thể đã đầy.'));};
  });
}
function notify(){
  window.dispatchEvent(new Event(signal));
  if(globalThis.BroadcastChannel){const channel=new BroadcastChannel(signal);channel.postMessage('saved');channel.close();}
  try{localStorage.setItem(signal,crypto.randomUUID());}catch{}
}
export function browserPreviewStorage(){
  return {read:()=>transaction('readonly'),write:async value=>{await transaction('readwrite',value);notify();},clear:async()=>{await transaction('readwrite',null);notify();}};
}
export function subscribePreview(callback){
  const channel=globalThis.BroadcastChannel?new BroadcastChannel(signal):null;
  if(channel)channel.onmessage=callback;
  const storage=e=>{if(e.key===signal)callback();};
  window.addEventListener(signal,callback);window.addEventListener('storage',storage);
  return()=>{channel?.close();window.removeEventListener(signal,callback);window.removeEventListener('storage',storage);};
}
export function previewMedia(media=[]){return media.map(m=>({path:m.path,name:m.name,preview:'data:image/webp;base64,'+m.base64}));}
export function createPreviewAPI(initialData,storage=browserPreviewStorage()){
  async function snapshot(){
    const saved=await storage.read();
    if(saved){if(saved.version!==1||!Array.isArray(saved.media))throw Error('Dữ liệu dùng thử không đúng phiên bản. Hãy khôi phục dữ liệu dùng thử.');validateContent(saved.data);return saved;}
    return {version:1,data:structuredClone(initialData),media:[]};
  }
  return {
    snapshot,
    load:async()=>structuredClone((await snapshot()).data),
    media:async()=>previewMedia((await snapshot()).media),
    publish:async(data,uploads=[])=>{
      validateContent(data);
      const saved=await snapshot(),media=new Map(saved.media.map(m=>[m.path,m]));
      for(const upload of uploads){
        if(!upload.asset?.startsWith('/assets/images/uploads/')||typeof upload.base64!=='string')throw Error('Ảnh dùng thử không hợp lệ.');
        media.set(upload.asset,{path:upload.asset,name:upload.name,base64:upload.base64});
      }
      await storage.write({version:1,data:structuredClone(data),media:[...media.values()],savedAt:new Date().toISOString()});
      return {sha:'preview'};
    },
    reset:()=>storage.clear(),
  };
}
