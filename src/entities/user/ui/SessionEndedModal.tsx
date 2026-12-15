'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useId } from 'react';
import { HOME_PATH, LOGIN_PATH } from '@/shared/config/routes';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

// 저장하지 않은 내용이 있는 화면(에디터, 글쓰기)에서 로그인이 풀렸을 때 띄운다.
// 이 화면을 그대로 두고 새 탭에서 로그인하면(저장소가 같아서 이 탭도 바로 로그인 상태가 된다) 이어서 저장할 수 있다.
// 다른 탭에서 로그인하면 이 모달을 띄운 쪽(useSessionEnd)이 로그인된 것을 보고 모달을 없앤다.
// 선택하지 않고 닫을 수 없다. (Esc, 배경 클릭 무시) 닫으면 로그인이 풀린 상태로 내용을 계속 고치게 된다.
export function SessionEndedModal() {
   const router = useRouter();
   const titleId = useId();

   const openLogin = () => {
      window.open(LOGIN_PATH, '_blank', 'noopener');
   };

   return (
      <Modal titleId={titleId} onClose={() => {}} showCloseButton={false} className="max-w-lg">
         <div className="px-8 py-9">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand-orange-light text-brand-orange">
               <LogOut aria-hidden className="size-6" />
            </span>
            <h2 id={titleId} className="mt-6 text-2xl font-bold text-black">
               로그인 시간이 만료되었어요
            </h2>
            <p className="mt-3 text-sm break-keep whitespace-pre-line text-black/60">
               {
                  '저장되지 않은 내용이 있어요.\n새 탭에서 로그인하고 돌아와 이어서 작업/저장할 수 있어요.\n(로그인 상태 유지 선택이 필요해요)'
               }
            </p>
            <div className="mt-8 grid grid-cols-2 gap-2">
               <Button size="form" onClick={openLogin} className="w-full">
                  새 탭에서 로그인
               </Button>
               <Button
                  size="form"
                  variant="outline"
                  onClick={() => router.replace(HOME_PATH)}
                  className="w-full"
               >
                  저장하지 않고 나가기
               </Button>
            </div>
         </div>
      </Modal>
   );
}
