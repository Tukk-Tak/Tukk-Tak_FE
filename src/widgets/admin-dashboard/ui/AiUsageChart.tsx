'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useAiUsage } from '@/entities/admin-stats';
import { LoadError } from '@/shared/ui/LoadError';
import { getUsageView, UNIT_OF_MODE, type UsageMode } from '../model/usageBars';
import { UsageBarChart } from './UsageBarChart';

const MODES: { id: UsageMode; label: string }[] = [
   { id: 'daily', label: '일별' },
   { id: 'monthly', label: '월별' },
];

const NAV_BUTTON =
   'border-brand-line text-brand-brown hover:bg-brand-orange-light flex size-8 cursor-pointer items-center justify-center rounded-lg border bg-white disabled:cursor-not-allowed disabled:bg-black/[0.03] disabled:text-black/20 disabled:hover:bg-black/[0.03]';

// AI 사용 횟수 카드: 일별/월별 전환, 기간 이동, 범례, 막대그래프.
// 일별은 30일, 월별은 12개월씩 서버에서 받아 오고, 화살표는 한 구간(page)씩 과거로 옮긴다.
// 이전/다음 화살표가 꺼지는 시점도 서버가 알려 준다.
export function AiUsageChart() {
   const [mode, setMode] = useState<UsageMode>('daily');
   const [page, setPage] = useState(0); // 0 = 가장 최근 구간, 1 = 한 구간 전

   const result = useAiUsage(UNIT_OF_MODE[mode], page);
   const usage = result.status === 'success' ? result.usage : null;
   const view = usage ? getUsageView(usage) : null;
   const monthly = mode === 'monthly';

   return (
      <section
         aria-labelledby="ai-usage-title"
         className="border-brand-line mt-4 rounded-2xl border bg-white px-5 py-5 sm:px-8"
      >
         <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="ai-usage-title" className="text-lg font-bold text-black">
               AI 사용 횟수
            </h2>
            <div
               role="group"
               aria-label="집계 단위"
               className="bg-brand-orange-light flex rounded-full p-1"
            >
               {MODES.map(({ id, label }) => (
                  <button
                     key={id}
                     type="button"
                     aria-pressed={mode === id}
                     onClick={() => {
                        setMode(id);
                        setPage(0);
                     }}
                     className={`cursor-pointer rounded-full px-4 py-1.5 text-sm ${
                        mode === id
                           ? 'bg-[#2B2420] text-white'
                           : 'text-brand-brown/70 hover:text-brand-brown'
                     }`}
                  >
                     {label}
                  </button>
               ))}
            </div>
         </div>

         <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-5">
               <button
                  type="button"
                  aria-label="이전 기간"
                  disabled={!usage?.hasPrevious}
                  onClick={() => setPage((value) => value + 1)}
                  className={NAV_BUTTON}
               >
                  <ChevronLeft className="size-4" aria-hidden />
               </button>
               <span className="text-brand-brown text-xs font-bold sm:text-sm">
                  {view?.rangeLabel ?? '\u00a0'}
               </span>
               <button
                  type="button"
                  aria-label="다음 기간"
                  disabled={!usage?.hasNext}
                  onClick={() => setPage((value) => value - 1)}
                  className={NAV_BUTTON}
               >
                  <ChevronRight className="size-4" aria-hidden />
               </button>
            </div>

            {usage?.items.some((item) => item.current) && (
               <p className="flex items-center gap-1.5 text-xs text-black/50">
                  <span
                     aria-hidden
                     className={`size-2.5 rounded-full ${
                        monthly ? 'border-brand-orange border border-dashed' : 'bg-brand-orange'
                     }`}
                  />
                  {monthly ? '진행 중' : '오늘'}
               </p>
            )}
         </div>

         {result.status === 'error' ? (
            <div className="mt-6">
               <LoadError message={result.message} onRetry={result.retry} />
            </div>
         ) : view ? (
            <UsageBarChart key={`${mode}-${page}`} bars={view.bars} mode={mode} />
         ) : (
            <div aria-hidden className="mt-6 mb-9 ml-9 h-60 animate-pulse rounded-lg bg-black/5" />
         )}
      </section>
   );
}
