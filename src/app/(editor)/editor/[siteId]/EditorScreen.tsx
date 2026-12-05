'use client';

import { getSiteTitle, type SiteContent, type SiteStatus } from '@/entities/site';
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
         {/* TODO: 사이트 이름은 처음 내용의 헤더 상호명이다. 편집 중인 값을 따라가게 할지는 정하지 않았다. */}
         <EditorLayout siteName={getSiteTitle(initialSite)} siteId={siteId} siteStatus={siteStatus}>
            <EditableSite />
         </EditorLayout>
      </EditorSiteProvider>
   );
}
