'use client';

import { memo, useCallback } from 'react';
import type { SiteContent, SiteStatus } from '@/entities/site';
import { useSession } from '@/entities/user/model/useSession';
import { useSessionEnd } from '@/entities/user/model/useSessionEnd';
import { SessionEndedModal } from '@/entities/user/ui/SessionEndedModal';
import { EditorHeader, type EditorMode } from '@/features/editor-header';
import { useSaveSite } from '@/features/editor-save';
import { useEditorSite, useEditorSiteStore } from '@/features/editor-site';
import { DeployCompleteModal, DeployModal, RedeployModal } from '@/features/site-deploy';
import { useDeployFlow } from '../model/useDeployFlow';

interface EditorTopBarProps {
   mode: EditorMode;
   onModeChange: (mode: EditorMode) => void;
   siteId: number | null; // 아직 저장한 적이 없으면 null
   siteStatus: SiteStatus;
   hasUnpublishedChanges: boolean; // 불러온 시점에 반영 안 된 저장 내용이 있는지
   aiDraftId?: number; // 저장하지 않은 AI 초안으로 시작했을 때. 첫 저장에 함께 보낸다.
   captureSite?: (content: SiteContent) => Promise<File | null>; // 배포한 사이트의 첫 화면 사진을 만든다.
}

// 상단 바와 저장·배포 기능. 저장 안 됨 표시와 자동 저장은 편집할 때마다 사이트 내용을 봐야 해서,
// 배포 흐름(저장 여부 확인, 블록 점검, 모달)도 저장 상태를 봐야 해서 함께 둔다.
// 사이트 내용 구독을 이 부품에 모아 둔다. 그래야 글자를 칠 때 에디터 전체가 아니라 상단 바만 다시 그려진다.
export const EditorTopBar = memo(function EditorTopBar({
   mode,
   onModeChange,
   siteId,
   siteStatus,
   hasUnpublishedChanges,
   aiDraftId,
   captureSite,
}: EditorTopBarProps) {
   const session = useSession();
   const site = useEditorSite((state) => state.site);
   const savedSite = useEditorSite((state) => state.savedSite);
   const markSaved = useEditorSite((state) => state.markSaved);
   const store = useEditorSiteStore();
   const canUndo = useEditorSite((state) => state.past.length > 0);
   const canRedo = useEditorSite((state) => state.future.length > 0);
   const undo = useEditorSite((state) => state.undo);
   const redo = useEditorSite((state) => state.redo);

   // 최초 저장 뒤에 주소를 /editor/{siteId}로 바꾼다. 화면을 다시 불러오지 않아 편집 상태와 되돌리기 기록이 유지된다.
   const handleCreated = useCallback((createdId: number) => {
      window.history.replaceState(null, '', `/editor/${createdId}`);
   }, []);

   const {
      siteId: savedSiteId,
      save,
      saving,
      unsaved,
      status,
   } = useSaveSite({
      site,
      savedSite,
      getSnapshot: store.getState,
      markSaved,
      initialSiteId: siteId,
      aiDraftId,
      canAutosave: Boolean(session.user),
      onCreated: handleCreated,
   });

   // 편집하는 중에 로그인이 풀리면(만료·다른 탭의 로그아웃) 저장하지 않은 내용이 있을 때는 이동하지 않고 모달로 묻는다.
   // 저장할 내용이 없으면 메인으로 보낸다.
   const { promptOpen: sessionEnded } = useSessionEnd({ hasUnsaved: unsaved });

   const deploy = useDeployFlow({
      siteId: savedSiteId,
      siteStatus,
      hasUnpublishedChanges,
      savedSite,
      unsaved,
      saving,
      getSiteContent: () => store.getState().site,
      captureSite,
   });

   const previewFromModal = () => {
      deploy.close();
      onModeChange('preview');
   };

   return (
      <>
         {sessionEnded && <SessionEndedModal />}
         <EditorHeader
            mode={mode}
            onModeChange={onModeChange}
            saveStatus={status}
            hasUnsaved={unsaved}
            saving={saving}
            onSave={() => save()}
            published={deploy.published}
            unreflected={deploy.unreflected}
            hasUnreflectedSave={() => deploy.isUnreflected(store.getState().savedSite)}
            onDeploy={deploy.start}
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={undo}
            onRedo={redo}
         />
         {deploy.step?.name === 'form' && (
            <DeployModal
               siteId={deploy.step.siteId}
               onClose={deploy.close}
               onPreview={previewFromModal}
               onDeployed={deploy.complete}
            />
         )}
         {deploy.step?.name === 'redeploy' && (
            <RedeployModal
               siteId={deploy.step.siteId}
               onClose={deploy.close}
               onPreview={previewFromModal}
               onRedeployed={deploy.completeRedeploy}
            />
         )}
         {deploy.step?.name === 'complete' && (
            <DeployCompleteModal
               url={deploy.step.url}
               onClose={deploy.close}
               onShare={deploy.share}
               sharing={deploy.sharing}
            />
         )}
      </>
   );
});
