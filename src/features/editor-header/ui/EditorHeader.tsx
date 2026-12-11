'use client';

import { Redo2, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type MouseEvent } from 'react';
import { MY_SITES_PATH } from '@/shared/config/routes';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { Button } from '@/shared/ui/Button';
import type { EditorMode } from '../types';
import { LeaveEditorModal } from './LeaveEditorModal';
import { ModeToggle } from './ModeToggle';
import { UnpublishedModal } from './UnpublishedModal';

// 로고를 누르면 가는 곳. 서비스 헤더의 로고와 같다.
const HOME_PATH = '/';

interface EditorHeaderProps {
   mode: EditorMode;
   onModeChange: (mode: EditorMode) => void;
   // 저장 버튼 왼쪽의 안내 문구와, 저장 버튼에 점을 찍을지(아직 저장되지 않은 내용이 있는지)
   saveStatus: { text: string; unsaved: boolean };
   hasUnsaved: boolean; // 한 번도 저장하지 않았거나 저장한 뒤에 고쳤는지. 나갈 때 확인할지 정한다.
   saving: boolean;
   onSave: () => Promise<boolean>; // 저장에 성공하면 true
   published: boolean; // 이미 배포한 사이트인지
   unreflected: boolean; // 저장했지만 배포 사이트에 반영하지 않은 내용이 있는지
   hasUnreflectedSave: () => boolean; // 위와 같은 판단을 지금 저장된 내용으로 다시 한다. (저장한 직후에 쓴다)
   onDeploy: () => void; // [배포] / [수정사항 반영]
   // 되돌리기 / 다시하기. 되돌릴 내용이 없으면 버튼이 비활성화된다.
   canUndo: boolean;
   canRedo: boolean;
   onUndo: () => void;
   onRedo: () => void;
}

// 실행 취소·다시 실행은 편집 모드에서만 쓸 수 있다.
// 미리보기에서는 편집과 관련된 오른쪽 영역(저장 안내, 저장, 배포)을 숨긴다.
// 로고를 누르면 메인으로 가고, 저장하지 않은 내용(첫 저장 전 포함)이 있으면 먼저 나가도 되는지 묻는다.
// 배포한 사이트에 반영하지 않은 저장 내용이 있으면 그 사실도 알린다. 저장하고 나가는 경우에는 저장한 뒤에 알린다.
export function EditorHeader({
   mode,
   onModeChange,
   saveStatus,
   hasUnsaved,
   saving,
   onSave,
   published,
   unreflected,
   hasUnreflectedSave,
   onDeploy,
   canUndo,
   canRedo,
   onUndo,
   onRedo,
}: EditorHeaderProps) {
   const router = useRouter();
   const [leaveModal, setLeaveModal] = useState<'unsaved' | 'unpublished' | null>(null);
   // 배포한 사이트에 반영할 것이 없는 상태
   const upToDate = published && !unreflected && !hasUnsaved;

   const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (!hasUnsaved && !unreflected) return;
      // 새 탭으로 여는 클릭(Ctrl/Cmd/Shift)은 지금 화면을 떠나지 않으므로 그대로 둔다.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      setLeaveModal(hasUnsaved ? 'unsaved' : 'unpublished');
   };

   // "저장하고 나가기"를 누른 뒤 저장이 끝나기를 기다리는지. 그사이에 모달을 닫으면 나가기를 취소한다.
   const leavingRef = useRef(false);

   const closeLeaveModal = () => {
      leavingRef.current = false;
      setLeaveModal(null);
   };

   const saveAndLeave = async () => {
      leavingRef.current = true;
      const saved = await onSave();
      // 나가기를 취소했으면 저장만 하고 에디터에 남는다.
      if (!leavingRef.current) return;
      // 실패하면 모달을 닫고 에디터에 남는다. 이유는 토스트로 보여 준다.
      if (!saved) closeLeaveModal();
      // 되돌려서 공개 내용과 같아졌다면 알릴 것이 없다.
      else if (hasUnreflectedSave()) setLeaveModal('unpublished');
      else router.push(HOME_PATH);
   };

   return (
      <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-brand-line bg-white px-6">
         <div className="flex items-center gap-4">
            <Link
               href={HOME_PATH}
               aria-label="뚝딱 메인으로 가기"
               onClick={handleLogoClick}
               className="flex cursor-pointer items-center"
            >
               <BrandLogo />
            </Link>
            <span aria-hidden className="h-8 w-px bg-brand-line" />
            <div className="flex items-center gap-1">
               <HistoryButton
                  label="실행 취소"
                  disabled={mode !== 'edit' || !canUndo}
                  onClick={onUndo}
               >
                  <Undo2 aria-hidden className="size-4" />
               </HistoryButton>
               <HistoryButton
                  label="다시 실행"
                  disabled={mode !== 'edit' || !canRedo}
                  onClick={onRedo}
               >
                  <Redo2 aria-hidden className="size-4" />
               </HistoryButton>
            </div>
            <ModeToggle mode={mode} onModeChange={onModeChange} />
         </div>

         {mode === 'edit' && (
            <div className="flex items-center gap-3">
               <span role="status" className="text-xs text-black/50">
                  {saveStatus.text}
               </span>
               <div className="relative">
                  <Button
                     variant="outline"
                     className="h-10 px-5"
                     disabled={saving}
                     onClick={() => void onSave()}
                  >
                     저장
                  </Button>
                  {saveStatus.unsaved && (
                     <span
                        aria-hidden
                        className="absolute -top-1 -right-1 size-2.5 rounded-full bg-brand-orange"
                     />
                  )}
               </div>
               <Button
                  variant={upToDate ? 'outline' : 'solid'}
                  className="h-10 gap-2 px-6"
                  onClick={onDeploy}
               >
                  {upToDate && (
                     <span aria-hidden className="size-2 rounded-full bg-state-success" />
                  )}
                  {upToDate ? '배포됨' : published ? '수정사항 반영' : '배포'}
               </Button>
            </div>
         )}

         {leaveModal === 'unsaved' && (
            <LeaveEditorModal
               onClose={closeLeaveModal}
               onLeave={() => router.push(HOME_PATH)}
               onSaveAndLeave={() => void saveAndLeave()}
               saving={saving}
            />
         )}
         {leaveModal === 'unpublished' && (
            <UnpublishedModal onStay={closeLeaveModal} onLeave={() => router.push(MY_SITES_PATH)} />
         )}
      </header>
   );
}

function HistoryButton({
   label,
   disabled,
   onClick,
   children,
}: {
   label: string;
   disabled: boolean;
   onClick: () => void;
   children: React.ReactNode;
}) {
   return (
      <button
         type="button"
         disabled={disabled}
         aria-label={label}
         title={label}
         onClick={onClick}
         className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-black/70 transition-colors not-disabled:hover:bg-black/5 disabled:cursor-not-allowed disabled:text-black/30"
      >
         {children}
      </button>
   );
}
