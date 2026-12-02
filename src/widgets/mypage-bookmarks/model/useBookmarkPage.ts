import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

// 북마크 목록의 페이지 번호를 주소(?page=2)에 담는다. 새로고침이나 뒤로 가기를 해도 보던 페이지가 유지된다.
// 주소의 값이 1 이상의 정수가 아니면 1페이지로 본다. 1페이지는 주소에 적지 않는다.
export function useBookmarkPage() {
   const router = useRouter();
   const pathname = usePathname();
   const searchParams = useSearchParams();

   const raw = Number(searchParams.get('page'));
   const page = Number.isInteger(raw) && raw >= 1 ? raw : 1;

   const move = useCallback(
      (next: number, mode: 'push' | 'replace') => {
         const params = new URLSearchParams(searchParams.toString());
         if (next <= 1) params.delete('page');
         else params.set('page', String(next));
         const query = params.toString();
         router[mode](query ? `${pathname}?${query}` : pathname);
      },
      [router, pathname, searchParams],
   );

   // 페이지 번호를 눌렀을 때. 뒤로 가기로 이전 페이지로 돌아올 수 있게 기록을 남긴다.
   const goToPage = useCallback((next: number) => move(next, 'push'), [move]);
   // 범위를 넘은 페이지를 마지막 페이지로 맞출 때. 잘못된 주소가 기록에 남지 않게 바꿔 쓴다.
   const syncPage = useCallback((next: number) => move(next, 'replace'), [move]);

   return { page, goToPage, syncPage };
}
