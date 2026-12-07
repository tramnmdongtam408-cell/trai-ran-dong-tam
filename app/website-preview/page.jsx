import WebsitePreview from '../../components/WebsitePreview';
import {content,homeData} from '../../lib/content.mjs';
export const metadata={title:'Website dùng thử',robots:{index:false,follow:false}};
export default function WebsitePreviewPage(){
  const data={...content,documents:content.documents.filter(d=>d.status==='published'&&!d.deletedAt)};
  return <WebsitePreview initialData={data} homeData={homeData}/>;
}
