'use client';

import { LogOut, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { signOut } from '@/entities/user/model/sessionStore';
import type { User } from '@/entities/user/types';
import { UserAvatar } from '@/entities/user/ui/UserAvatar';
import { ADMIN_PATH, HOME_PATH } from '@/shared/config/routes';
import { useDismissibleMenu } from '@/shared/lib/useDismissibleMenu';
import { useSingleFlight } from '@/shared/lib/useSingleFlight';

const ITEM_CLASS =
   'flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-black/80 hover:bg-brand-orange-light/60 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent';

// 관리자 계정의 프로필 메뉴. 일반 회원의 메뉴(사업자 인증 상태, 마이페이지)는 관리자에게 필요 없어서,
// 이름과 "관리자 계정" 표시, 관리자 페이지, 로그아웃만 둔다. 서비스 헤더와 관리자 헤더가 함께 쓴다.
export function AdminProfileMenu({ user }: { user: User }) {
   const [open, setOpen] = useState(false);
   const router = useRouter();
   const pathname = usePathname();
   const rootRef = useRef<HTMLDivElement>(null);
   const { run, pending } = useSingleFlight();

   const close = useCallback(() => setOpen(false), []);
   useDismissibleMenu(open, rootRef, close);

   const handleLogout = () =>
      run(async () => {
         await signOut();
         setOpen(false);
         // 직접 로그아웃하면 어느 화면에서든 메인으로 간다. (로그인한 사용자만 보는 화면은 스스로도 메인으로 보낸다.)
         // 이미 메인이면 가지 않는다. 같은 주소로 이동하면 스크롤이 맨 위로 되돌아가기 때문이다.
         if (pathname !== HOME_PATH) router.replace(HOME_PATH);
      });

   return (
      <div ref={rootRef} className="relative">
         <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white py-1 pr-1 pl-1 sm:pr-4"
         >
            <UserAvatar nickname={user.nickname} tone="dark" />
            <span className="hidden text-sm font-medium text-black sm:inline">{user.nickname}</span>
         </button>

         {open && (
            <div
               role="menu"
               className="border-brand-line shadow-card absolute top-full right-0 z-10 mt-2 w-48 rounded-2xl border bg-white p-2"
            >
               <div className="border-brand-line border-b px-3 pt-2 pb-3">
                  <p className="text-sm font-bold wrap-break-word text-black">{user.nickname}</p>
                  <p className="mt-0.5 text-xs text-black/40">관리자 계정</p>
               </div>

               <div className="mt-2 flex flex-col">
                  <Link href={ADMIN_PATH} role="menuitem" onClick={close} className={ITEM_CLASS}>
                     <ShieldCheck aria-hidden className="size-4" />
                     관리자 페이지
                  </Link>
                  <button
                     type="button"
                     role="menuitem"
                     disabled={pending}
                     onClick={handleLogout}
                     className={ITEM_CLASS}
                  >
                     <LogOut aria-hidden className="size-4" />
                     로그아웃
                  </button>
               </div>
            </div>
         )}
      </div>
   );
}
