'use client';

import { FileX2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAiDraft } from '@/entities/ai-draft';
import { useRemainingAi } from '@/entities/plan';
import { getSiteTitle } from '@/entities/site';
import { useMemberEntry } from '@/entities/user/model/useMemberEntry';
import { useSessionEnd } from '@/entities/user/model/useSessionEnd';
import {
   ApplyDraftModal,
   DiscardDraftModal,
   DraftFailedBar,
   DraftGeneratingCard,
   DraftReadyBar,
} from '@/features/ai-draft';
import {
   CREATE_WITH_AI_PATH,
   getEditorPathWithTemplate,
   MY_SITES_PATH,
} from '@/shared/config/routes';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { ErrorScreen } from '@/shared/ui/ErrorScreen';
import { DraftSkeleton, EditorDraftLayout } from '@/widgets/editor-layout';
import { SiteRenderer } from '@/widgets/site-renderer';
import { EditorLoading } from '../../[siteId]/EditorLoading';
import { EditorScreen } from '../../[siteId]/EditorScreen';

const NEW_SITE_NAME = '새 사이트';

// AI 초안 확인 화면. 초안의 상태에 따라 다른 화면을 보여 주고, 적용하면 에디터로 바뀐다.
// - 만드는 중: 안내 카드와 뼈대. 끝날 때까지 확인하다가 저절로 완성 화면으로 바뀐다.
// - 완성: 초안 미리보기와 [초안 적용하기] 바. 적용해야 편집할 수 있다.
// - 실패: 실패 사유와 다시 만들기.
// 적용한 초안은 처음 저장할 때 서버에 초안 id가 함께 가서 사이트로 바뀐다. (저장하기 전까지는 초안으로 남아 있다.)
export function AiDraftScreen({ draftId }: { draftId: number }) {
   const router = useRouter();
   const { entered } = useMemberEntry();
   const { state, retry } = useAiDraft(draftId, entered);
   // 횟수는 초안이 완성될 때 차감되므로, 완성된 뒤에 불러와야 맞는 값이 나온다.
   const completed = state.status === 'ready' && state.result.status === 'COMPLETED';
   const remainingAi = useRemainingAi(entered && completed);
   const [applied, setApplied] = useState(false);
   const [discarding, setDiscarding] = useState(false);
   const [confirmingApply, setConfirmingApply] = useState(false);
   // 초안을 적용하기 전에는 편집한 내용이 없으므로, 로그인이 풀리면 메인으로 보낸다. (초안은 서버에 남는다.)
   // 적용해서 에디터가 열린 뒤에는 에디터 상단 바가 저장하지 않은 내용을 보고 처리한다.
   useSessionEnd({ enabled: !applied });

   const regenerate = () => router.push(CREATE_WITH_AI_PATH);
   const startBlank = () => router.push(getEditorPathWithTemplate('blank'));

   if (state.status === 'loading') return <EditorLoading label="AI 초안을 불러오는 중이에요" />;

   if (state.status === 'error') {
      const code = state.error.status;
      return (
         <ErrorScreen
            standalone
            code={code ? String(code) : '!'}
            icon={FileX2}
            title="AI 초안을 불러오지 못했어요"
            description={state.error.message}
            actions={
               <>
                  <Button size="form" onClick={retry}>
                     다시 시도
                  </Button>
                  <ButtonLink href={MY_SITES_PATH} variant="outline" size="form">
                     내 사이트로
                  </ButtonLink>
               </>
            }
         />
      );
   }

   const { result } = state;

   if (result.status === 'COMPLETED') {
      if (applied) {
         return <EditorScreen siteId={null} initialSite={result.content} aiDraftId={draftId} />;
      }
      return (
         <>
            <EditorDraftLayout
               topBar={
                  <DraftReadyBar
                     remainingAi={remainingAi}
                     onApply={() => setConfirmingApply(true)}
                     onRegenerate={regenerate}
                     onDiscard={() => setDiscarding(true)}
                  />
               }
               headerNotice="저장되지 않은 변경사항"
               siteName={getSiteTitle(result.content)}
               infoLabel="초안 미리보기"
               panelMessage="초안을 적용하면 여기서 편집할 수 있어요"
               generating={false}
            >
               <SiteRenderer site={result.content} />
            </EditorDraftLayout>
            {confirmingApply && (
               <ApplyDraftModal
                  onConfirm={() => setApplied(true)}
                  onCancel={() => setConfirmingApply(false)}
               />
            )}
            {discarding && (
               <DiscardDraftModal
                  onApply={() => {
                     setDiscarding(false);
                     setApplied(true);
                  }}
                  onDiscard={startBlank}
                  onClose={() => setDiscarding(false)}
               />
            )}
         </>
      );
   }

   if (result.status === 'FAILED') {
      return (
         <EditorDraftLayout
            topBar={
               <DraftFailedBar
                  reason={result.failReason}
                  onRegenerate={regenerate}
                  onStartBlank={startBlank}
               />
            }
            siteName={NEW_SITE_NAME}
            plainCanvas
            panelMessage="초안을 만들지 못해서 편집할 수 없어요"
            generating={false}
         >
            <DraftSkeleton still />
         </EditorDraftLayout>
      );
   }

   return (
      <EditorDraftLayout
         siteName={NEW_SITE_NAME}
         plainCanvas
         panelMessage={'초안이 완성되면\n여기서 편집할 수 있어요'}
         generating
      >
         <DraftGeneratingCard />
         <DraftSkeleton />
      </EditorDraftLayout>
   );
}
