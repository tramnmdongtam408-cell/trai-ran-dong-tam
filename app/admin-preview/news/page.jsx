import AdminPreview from '../../../components/AdminPreview';
import {content} from '../../../lib/content.mjs';
import '../../admin/admin.css';
export const metadata={title:'Dùng thử tin dẫn nguồn',robots:{index:false,follow:false}};
export default function NewsPreviewPage(){
  const data={...content,documents:content.documents.filter(d=>d.status==='published'&&!d.deletedAt)};
  return <AdminPreview initialData={data} initialSection="news"/>;
}
