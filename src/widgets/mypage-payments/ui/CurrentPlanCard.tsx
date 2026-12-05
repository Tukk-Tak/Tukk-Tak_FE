'use client';

import { useState } from 'react';
import type { Subscription } from '@/entities/plan';
import { PaymentModal } from '@/features/plan-checkout';
import type { PaidPlanName } from '@/shared/config/plans';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { formatDate, formatShortRange } from '../model/format';

// 현재 플랜과 사용 현황. 유료 플랜은 여기서 연장하고, FREE는 요금제로 안내한다.
export function CurrentPlanCard({ subscription }: { subscription: Subscription }) {
   const { current, queued, limits, usage } = subscription;
   const [extending, setExtending] = useState<PaidPlanName | null>(null);
   const paidPlan = current.planName === 'FREE' ? null : current.planName;

   const usageRows = [
      { label: 'AI 사용', value: `${usage.aiUsed} / ${limits.aiUsageLimit}회` },
      { label: '배포', value: `${usage.publishedCount} / ${limits.publishLimit}개` },
      { label: '저장', value: `${usage.savedCount} / ${limits.saveLimit}개` },
   ];

   return (
      <section
         aria-label="현재 플랜"
         className="border-brand-line bg-brand-orange-light/40 flex flex-col gap-6 rounded-2xl border p-6 sm:p-8 lg:flex-row lg:items-center"
      >
         <div className="lg:border-brand-line min-w-0 lg:w-80 lg:shrink-0 lg:border-r lg:pr-8">
            <p className="text-xs font-bold text-black/40">현재 플랜</p>
            <p className="text-brand-orange mt-1 text-3xl font-bold">{current.planName}</p>
            <p className="mt-2 text-sm text-black/60">
               {paidPlan === null
                  ? '무료 이용 중'
                  : current.unlimited
                    ? '기간 제한 없이 이용 중'
                    : `이용 기간 ${formatDate(current.startDate)} ~ ${formatDate(current.endDate)}`}
            </p>
            {queued.length > 0 && (
               <ul className="mt-2 space-y-1 text-xs text-black/50">
                  {queued.map((item) => (
                     <li key={`${item.planName}-${item.startDate}`}>
                        예정: {item.planName} {formatShortRange(item.startDate, item.endDate)}
                        {item.paused && ' (일시정지)'}
                     </li>
                  ))}
               </ul>
            )}
         </div>

         <dl className="min-w-0 flex-1 space-y-2 text-sm">
            {usageRows.map((row) => (
               <div key={row.label} className="flex items-center justify-between gap-4">
                  <dt className="text-black/40">{row.label}</dt>
                  <dd className="text-brand-brown font-bold">{row.value}</dd>
               </div>
            ))}
         </dl>

         {paidPlan === null ? (
            <ButtonLink href="/pricing" size="field" className="shrink-0">
               요금제 보기
            </ButtonLink>
         ) : (
            !current.unlimited && (
               <Button size="field" onClick={() => setExtending(paidPlan)}>
                  연장하기
               </Button>
            )
         )}

         {extending && (
            <PaymentModal tier={extending} extension onClose={() => setExtending(null)} />
         )}
      </section>
   );
}
