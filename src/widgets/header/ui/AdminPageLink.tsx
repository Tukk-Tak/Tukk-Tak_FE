import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { ADMIN_PATH } from '@/shared/config/routes';

// 관리자 계정일 때 서비스 헤더에서 "사이트 만들기" 자리에 놓이는 관리자 페이지 버튼.
export function AdminPageLink() {
   return (
      <Link
         href={ADMIN_PATH}
         className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-black/80"
      >
         <ShieldCheck aria-hidden className="size-4" />
         관리자 페이지
      </Link>
   );
}
