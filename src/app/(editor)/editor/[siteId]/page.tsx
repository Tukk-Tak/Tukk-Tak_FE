// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import { notFound } from 'next/navigation';
import { getTemplate } from '@/entities/template';
import { NewSiteEditor } from './NewSiteEditor';
import { SavedSiteEditor } from './SavedSiteEditor';

// 아직 저장하지 않은 새 사이트의 주소 (/editor/temp)
const NEW_SITE_ID = 'temp';

interface EditorPageProps {
   params: Promise<{ siteId: string }>;
   searchParams: Promise<{ template?: string }>;
}

// Next 15부터 params와 searchParams는 Promise라서 async 페이지로 만들고 await로 받는다.
export default async function EditorPage({ params, searchParams }: EditorPageProps) {
   const { siteId } = await params;
   const { template: templateId } = await searchParams;

   if (siteId !== NEW_SITE_ID) {
      if (!/^\d+$/.test(siteId)) notFound();
      return <SavedSiteEditor key={siteId} siteId={Number(siteId)} />;
   }

   // 템플릿 원본은 모든 사용자가 같이 쓰는 값이라, 편집할 수 있도록 복사본을 쓴다.
   const template = getTemplate(templateId) ?? getTemplate('blank');
   const site = structuredClone(template!.content);

   // key: 같은 주소에서 ?template= 값만 바뀌어도 새 내용으로 저장소를 다시 만든다.
   return <NewSiteEditor key={templateId ?? ''} initialSite={site} />;
}
