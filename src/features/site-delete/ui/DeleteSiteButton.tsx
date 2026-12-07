'use client';

import { LoaderCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';
import { ConfirmModal } from '@/shared/ui/ConfirmModal';
import { useToast } from '@/shared/ui/toastContext';
import { deleteSite } from '../api/deleteSite';

// 배포한 사이트는 삭제하는 즉시 접속할 수 없게 되므로 안내 문구를 다르게 한다.
const CONFIRM_TEXT = {
   draft: {
      title: '정말 삭제할까요?',
      description: '삭제한 초안은 되살릴 수 없어요.',
   },
   published: {
      title: '배포 중인 사이트를 삭제할까요?',
      description: '삭제하면 배포된 사이트가 바로 내려가요.\n삭제한 사이트는 복구할 수 없어요.',
   },
};

interface DeleteSiteButtonProps {
   siteId: number;
   published: boolean;
   // 아이콘만 있는 버튼이라, 화면 읽기 프로그램이 어느 사이트의 삭제인지 알 수 있게 이름을 받는다.
   siteTitle: string;
   // 삭제했거나 이미 없는 사이트라서 목록에서 빼야 할 때 부른다.
   onRemoved: (siteId: number) => void;
}

// 사이트 삭제 버튼(휴지통). 누르면 확인 모달을 띄우고, 확인하면 삭제한다. 실패하면 서버가 준 문구를 토스트로 보여 준다.
// 썸네일 위에 놓이므로, 사이트 색에 아이콘이 묻히지 않게 흰 동그라미를 깐다.
export function DeleteSiteButton({
   siteId,
   published,
   siteTitle,
   onRemoved,
}: DeleteSiteButtonProps) {
   const toast = useToast();
   const [confirming, setConfirming] = useState(false);
   const { run, pending } = useSingleFlight();
   const text = published ? CONFIRM_TEXT.published : CONFIRM_TEXT.draft;

   const handleConfirm = () => {
      setConfirming(false);
      void run(async () => {
         try {
            await deleteSite(siteId);
            toast.show('사이트를 삭제했어요', { tone: 'success' });
            onRemoved(siteId);
         } catch (error) {
            // 로그인 시간이 지난 경우는 apiClient가 이미 안내했다.
            if (isUnauthorizedError(error)) return;
            const failure = toApiError(error);
            toast.show(failure.message, { tone: 'error' });
            // 다른 곳에서 이미 지운 사이트는 목록에 남겨 두지 않는다.
            if (failure.status === 404) onRemoved(siteId);
         }
      });
   };

   return (
      <>
         <button
            type="button"
            aria-label={pending ? `${siteTitle} 삭제 중` : `${siteTitle} 삭제`}
            title="삭제"
            disabled={pending}
            onClick={() => setConfirming(true)}
            className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white text-black/60 shadow-card transition-colors not-disabled:hover:text-state-error disabled:cursor-not-allowed"
         >
            {pending ? (
               <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
               <Trash2 aria-hidden className="size-4" />
            )}
         </button>

         {confirming && (
            <ConfirmModal
               title={text.title}
               description={text.description}
               confirmLabel="삭제하기"
               cancelLabel="취소"
               destructive
               onConfirm={handleConfirm}
               onCancel={() => setConfirming(false)}
            />
         )}
      </>
   );
}
