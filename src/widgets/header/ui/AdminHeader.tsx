'use client';

import Link from 'next/link';
import { useSession } from '@/entities/user/model/useSession';
import { ADMIN_PATH, HOME_PATH } from '@/shared/config/routes';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { AdminProfileMenu } from './AdminProfileMenu';
import { NotificationMenu } from './NotificationMenu';

// 관리자 페이지의 헤더. 서비스 헤더와 모양과 쓰임이 달라서(메뉴 없음, 관리자 표시, 서비스로 돌아가기) 따로 둔다.
// 알림은 서비스 헤더와 같은 NotificationMenu를 쓰고, 프로필은 관리자용 메뉴를 쓴다.
// 로고는 관리자 첫 화면(대시보드)으로, "서비스로 돌아가기"는 서비스 메인으로 보낸다.
// 세션을 확인하는 동안에는 오른쪽 영역을 비워 둔다. (서비스 헤더와 같은 이유)
export function AdminHeader() {
   const { status, user } = useSession();

   return (
      <header className="border-brand-line z-50 h-(--header-height) shrink-0 border-b bg-white">
         <div className="flex h-full items-center justify-between px-[4%]">
            <Link href={ADMIN_PATH} className="flex cursor-pointer items-center gap-2">
               <BrandLogo />
               <span className="font-display text-xl font-extrabold text-black">뚝딱</span>
               <span className="rounded-full bg-black px-2.5 py-1 text-xs leading-none font-bold text-white">
                  관리자
               </span>
            </Link>

            {status === 'ready' && user && (
               <div className="flex items-center gap-3 sm:gap-4">
                  <Link
                     href={HOME_PATH}
                     className="cursor-pointer text-xs font-medium text-black/60 hover:text-brand-orange"
                  >
                     서비스로 돌아가기
                  </Link>
                  <NotificationMenu key={user.nickname} />
                  <AdminProfileMenu user={user} />
               </div>
            )}
         </div>
      </header>
   );
}
