import type { BusinessVerification } from '@/entities/admin-business';
import { formatFailReason, formatMember, formatVerifiedAt } from '../model/formatVerification';
import { BusinessStatusBadge } from './BusinessStatusBadge';

// 좁은 화면의 인증 내역 카드 목록. 표와 같은 정보를 담는다.
export function BusinessCardList({ items }: { items: BusinessVerification[] }) {
   return (
      <ul className="space-y-3">
         {items.map((item) => (
            <li
               key={`${item.status}-${item.id}`}
               className="border-brand-line rounded-2xl border bg-white px-5 py-4"
            >
               <div className="flex items-center justify-between gap-3">
                  <p className="text-brand-brown min-w-0 truncate text-sm font-bold">
                     {formatMember(item)}
                  </p>
                  <BusinessStatusBadge status={item.status} />
               </div>
               <p className="mt-1 text-[13px] text-black/70">
                  {item.businessNumber || '-'} · 대표 {item.ceoName || '-'}
               </p>
               {item.status !== 'APPROVED' && (
                  <p className="mt-1 text-[13px] text-black/70">사유: {formatFailReason(item)}</p>
               )}
               <p className="mt-1 text-xs text-black/40">{formatVerifiedAt(item.verifiedAt)}</p>
            </li>
         ))}
      </ul>
   );
}
