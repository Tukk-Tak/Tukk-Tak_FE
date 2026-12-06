'use client';

import type { SiteContent, SiteStatus } from '@/entities/site';
import { EditorSiteProvider } from '@/features/editor-site';
import { EditorLayout } from '@/widgets/editor-layout';
import { EditableSite } from './EditableSite';

interface EditorScreenProps {
   siteId: number | null; // 아직 저장한 적이 없으면 null
   siteStatus?: SiteStatus;
   initialSite: SiteContent;
}

// 사이트 내용이 준비된 뒤의 에디터 화면. 조립만 한다.
export function EditorScreen({ siteId, siteStatus = 'DRAFT', initialSite }: EditorScreenProps) {
   return (
      <EditorSiteProvider initialSite={initialSite}>
         <EditorLayout siteId={siteId} siteStatus={siteStatus}>
            <EditableSite />
         </EditorLayout>
      </EditorSiteProvider>
   );
}
