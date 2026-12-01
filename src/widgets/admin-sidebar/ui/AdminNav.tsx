'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ADMIN_PATH } from '@/shared/config/routes';
import { isActivePath } from '@/shared/lib/isActivePath';
import { ADMIN_MENU } from '../model/menu';

interface AdminNavProps {
   // list: 큰 화면의 세로 목록(사이드바) / tabs: 작은 화면의 가로 탭
   variant: 'list' | 'tabs';
}

function itemClass(variant: AdminNavProps['variant'], active: boolean) {
   if (variant === 'tabs') {
      // block: 인라인이면 위아래 여백이 줄 높이에 반영되지 않아 탭이 줄 밖으로 삐져나와 스크롤바와 겹친다.
      return `block shrink-0 rounded-full px-4 py-2 text-sm whitespace-nowrap ${
         active
            ? 'bg-brand-orange-light font-bold text-brand-orange'
            : 'font-medium text-[#79716B] hover:text-brand-orange'
      }`;
   }
   // 현재 메뉴는 왼쪽 주황 막대와 옅은 주황 배경으로 보여 준다. (막대 자리는 항상 잡아 두어 선택이 바뀌어도 글자가 움직이지 않는다.)
   return `block rounded-r-lg border-l-4 px-4 py-3.5 text-[14px] ${
      active
         ? 'border-brand-orange bg-brand-orange-light font-bold text-brand-brown'
         : 'border-transparent font-medium text-[#79716B] hover:bg-brand-orange-light/50'
   }`;
}

// 관리자 메뉴. 지금 보고 있는 화면을 aria-current로 알린다.
// 대시보드(/admin)는 모든 관리자 주소의 앞부분이라, 다른 메뉴에서는 선택되지 않도록 주소가 정확히 같을 때만 현재로 본다.
// 가로 탭의 위아래 여백은 같게 둔다. (가로 스크롤 막대는 내용 위에 겹쳐 뜨고 높이가 10px이라 12px 여백 안에 들어간다.)
// 가로 탭에서는 구분 제목(배포 사이트 관리) 글자는 숨기고, 묶음 사이에 얇은 세로선을 둔다.
export function AdminNav({ variant }: AdminNavProps) {
   const pathname = usePathname();
   const activeRef = useRef<HTMLAnchorElement>(null);
   const tabs = variant === 'tabs';

   // 가로 탭은 화면보다 길어서, 현재 탭(예: 맨 끝의 배포 오류)이 보이지 않을 수 있다. 화면이 바뀌면 현재 탭을 가운데로 옮겨 보여 준다.
   useEffect(() => {
      if (!tabs) return;
      // 처음 열 때는 스크롤 영역의 크기가 정해지기 전이라 바로 옮기면 반영되지 않아서, 한 프레임 뒤에 옮긴다.
      const frame = requestAnimationFrame(() =>
         activeRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' }),
      );
      return () => cancelAnimationFrame(frame);
   }, [tabs, pathname]);

   return (
      <nav
         aria-label="관리자 메뉴"
         className={tabs ? 'flex items-center gap-1 px-[4%] py-3' : 'space-y-8'}
      >
         {ADMIN_MENU.map((group, index) => (
            <div
               key={group.title ?? 'main'}
               className={tabs ? 'flex shrink-0 items-center gap-1' : undefined}
            >
               {tabs && index > 0 && <span aria-hidden className="bg-brand-line mr-1 h-5 w-px" />}
               {group.title && !tabs && (
                  <p className="mb-2 px-4 text-xs font-medium text-black/40">{group.title}</p>
               )}
               <ul className={tabs ? 'flex gap-1' : 'space-y-1'}>
                  {group.items.map(({ label, href }) => {
                     const active =
                        href === ADMIN_PATH
                           ? pathname === ADMIN_PATH
                           : isActivePath(pathname, href);
                     return (
                        <li key={href} className={tabs ? 'shrink-0' : undefined}>
                           <Link
                              ref={active ? activeRef : undefined}
                              href={href}
                              aria-current={active ? 'page' : undefined}
                              className={`cursor-pointer ${itemClass(variant, active)}`}
                           >
                              {label}
                           </Link>
                        </li>
                     );
                  })}
               </ul>
            </div>
         ))}
      </nav>
   );
}
