'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getTodayKst } from '@/shared/lib/date';
import { getUsageView, type UsageMode } from '../model/usageBars';
import { UsageBarChart } from './UsageBarChart';

const MODES: { id: UsageMode; label: string }[] = [
   { id: 'daily', label: '일별' },
   { id: 'monthly', label: '월별' },
];

const NAV_BUTTON =
   'border-brand-line text-brand-brown hover:bg-brand-orange-light flex size-8 cursor-pointer items-center justify-center rounded-lg border bg-white disabled:cursor-not-allowed disabled:bg-black/[0.03] disabled:text-black/20 disabled:hover:bg-black/[0.03]';

// AI 사용 횟수 카드: 일별/월별 전환, 기간 이동, 범례, 막대그래프.
// 일별은 최근 30일, 월별은 12개월을 보여 주고 화살표는 그만큼씩 과거로 옮긴다. 오른쪽 화살표는 오늘이 들어 있는 화면에서 꺼진다.
export function AiUsageChart({ mock }: { mock?: string }) {
   const [today] = useState(getTodayKst);
   const [mode, setMode] = useState<UsageMode>('daily');
   const [offset, setOffset] = useState(0); // 0 = 오늘이 들어 있는 화면, 1 = 한 화면 전

   const view = useMemo(() => getUsageView(mode, today, offset, mock), [mode, today, offset, mock]);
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
                        setOffset(0);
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

         <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 sm:gap-5">
               <button
                  type="button"
                  aria-label="이전 기간"
                  onClick={() => setOffset((value) => value + 1)}
                  className={NAV_BUTTON}
               >
                  <ChevronLeft className="size-4" aria-hidden />
               </button>
               <span className="text-brand-brown text-xs font-bold sm:text-sm">
                  {view.rangeLabel}
               </span>
               <button
                  type="button"
                  aria-label="다음 기간"
                  disabled={offset === 0}
                  onClick={() => setOffset((value) => value - 1)}
                  className={NAV_BUTTON}
               >
                  <ChevronRight className="size-4" aria-hidden />
               </button>
            </div>

            {offset === 0 && (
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

         <UsageBarChart key={`${mode}-${offset}`} bars={view.bars} mode={mode} />
      </section>
   );
}
