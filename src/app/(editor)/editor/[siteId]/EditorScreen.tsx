'use client';

import type { SiteContent, SiteStatus } from '@/entities/site';
import { EditorSiteProvider } from '@/features/editor-site';
import { EditorLayout } from '@/widgets/editor-layout';
import { captureSite } from '@/widgets/site-renderer';
import { EditableSite } from './EditableSite';

interface EditorScreenProps {
   siteId: number | null; // 아직 저장한 적이 없으면 null
   siteStatus?: SiteStatus;
   hasUnpublishedChanges?: boolean;
   initialSite: SiteContent;
   aiDraftId?: number; // 저장하지 않은 AI 초안을 적용해서 연 경우
}

// 사이트 내용이 준비된 뒤의 에디터 화면. 조립만 한다.
export function EditorScreen({
   siteId,
   siteStatus = 'DRAFT',
   hasUnpublishedChanges = false,
   initialSite,
   aiDraftId,
}: EditorScreenProps) {
   return (
      <EditorSiteProvider initialSite={initialSite}>
         <EditorLayout
            siteId={siteId}
            siteStatus={siteStatus}
            hasUnpublishedChanges={hasUnpublishedChanges}
            aiDraftId={aiDraftId}
            captureSite={captureSite}
         >
            <EditableSite />
         </EditorLayout>
      </EditorSiteProvider>
   );
}
