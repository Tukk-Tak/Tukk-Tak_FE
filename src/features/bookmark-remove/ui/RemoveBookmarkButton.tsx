'use client';

import { Bookmark } from 'lucide-react';
import { useRef, useState } from 'react';
import { togglePostBookmark } from '@/entities/post';
import { isUnauthorizedError, toApiError } from '@/shared/lib/apiClient';
import { useToast } from '@/shared/ui/toastContext';

interface RemoveBookmarkButtonProps {
   postId: string;
   // 북마크를 해제했을 때. 이 버튼이 있던 카드를 목록에서 빼는 일은 호출하는 쪽이 한다.
   onRemoved: () => void;
}

// 마이페이지 북마크 목록의 "북마크 해제" 버튼. 썸네일 위에 놓이는 둥근 버튼이다.
// 서버는 토글로 처리해서 "해제"를 직접 요청할 수 없고 결과(북마크했는지)만 돌려준다.
// - 서버 처리가 끝난 뒤에 목록에서 뺀다. (실패하면 카드를 그대로 두고 서버 문구를 토스트로 알린다.)
// - 결과가 "북마크됨"이면 다른 곳에서 이미 해제된 글을 다시 북마크한 것이다. 이때는 목록에 그대로 남는 게 맞아서 빼지 않고,
//   해제되지 않았다는 안내를 띄운다. (지금은 북마크된 상태라 한 번 더 누르면 해제된다.)
// - 요청 중 연타를 막는다. (토글이라 연타가 겹치면 해제했다가 다시 북마크된다.)
export function RemoveBookmarkButton({ postId, onRemoved }: RemoveBookmarkButtonProps) {
   const toast = useToast();
   const [pending, setPending] = useState(false);
   const busyRef = useRef(false);

   const remove = async () => {
      if (busyRef.current) return;
      busyRef.current = true;
      setPending(true);
      try {
         const bookmarked = await togglePostBookmark(postId);
         if (!bookmarked) {
            onRemoved();
         } else {
            // 다른 곳에서 이미 해제된 글이라, 이 요청이 오히려 다시 북마크했다. 해제되지 않았다는 사실과 다시 하는 방법을 알린다.
            toast.show('이미 해제된 글이라 다시 북마크됐어요', {
               tone: 'info',
               description: '해제하려면 한 번 더 눌러주세요',
            });
         }
      } catch (error) {
         // 로그인 시간이 지난 경우는 apiClient가 이미 안내했다. 그 밖에는 서버가 준 문구를 그대로 보여 준다.
         if (!isUnauthorizedError(error)) toast.show(toApiError(error).message, { tone: 'error' });
      } finally {
         busyRef.current = false;
         setPending(false);
      }
   };

   return (
      <button
         type="button"
         aria-label="북마크 해제"
         disabled={pending}
         onClick={remove}
         className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-brand-orange shadow-sm not-disabled:hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
      >
         <Bookmark aria-hidden className="size-4.5 fill-brand-orange" />
      </button>
   );
}
