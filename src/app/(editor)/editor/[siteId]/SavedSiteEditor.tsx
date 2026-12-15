'use client';

import { FileX2 } from 'lucide-react';
import { useSiteDetail } from '@/entities/site';
import { useMemberEntry } from '@/entities/user/model/useMemberEntry';
import { HOME_PATH } from '@/shared/config/routes';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { ErrorScreen } from '@/shared/ui/ErrorScreen';
import { EditorLoading } from './EditorLoading';
import { EditorScreen } from './EditorScreen';

// 저장된 사이트를 불러와 에디터를 연다. 로그인 토큰이 브라우저에 있어서 브라우저에서 불러온다.
export function SavedSiteEditor({ siteId }: { siteId: number }) {
   const { entered } = useMemberEntry();
   const { state, retry } = useSiteDetail(siteId, entered);

   if (state.status === 'ready') {
      return (
         <EditorScreen
            siteId={state.site.siteId}
            siteStatus={state.site.siteStatus}
            hasUnpublishedChanges={state.site.hasUnpublishedChanges}
            initialSite={state.site.content}
         />
      );
   }

   if (state.status === 'error') {
      const code = state.error.status;
      return (
         <ErrorScreen
            standalone
            code={code ? String(code) : '!'}
            icon={FileX2}
            title="사이트를 불러오지 못했어요"
            description={state.error.message}
            actions={
               <>
                  <Button size="form" onClick={retry}>
                     다시 시도
                  </Button>
                  <ButtonLink href={HOME_PATH} variant="outline" size="form">
                     메인으로
                  </ButtonLink>
               </>
            }
         />
      );
   }

   return <EditorLoading label="사이트를 불러오는 중이에요" />;
}
