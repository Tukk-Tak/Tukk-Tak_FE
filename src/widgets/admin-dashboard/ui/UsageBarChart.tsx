'use client';

import { ChartColumn } from 'lucide-react';
import { useState } from 'react';
import { getChartScale } from '../model/chartScale';
import type { UsageBar, UsageMode } from '../model/usageBars';
import { UsageTooltip, type TooltipAlign } from './UsageTooltip';

const TOOLTIP_GAP = 8; // 막대 위 끝과 말풍선 사이(px)
const HATCH =
   'border border-dashed border-brand-orange bg-[repeating-linear-gradient(135deg,#e8622c59_0,#e8622c59_2px,transparent_2px,transparent_6px)]';

// 막대 모양. 오늘 막대와 눌러 본 막대는 진한 주황, 아직 집계 중인 이번 달은 점선 테두리(눌러 보면 빗금)이다.
function barClass(mode: UsageMode, bar: UsageBar, active: boolean) {
   if (mode === 'monthly' && bar.isCurrent) {
      return active ? HATCH : 'border border-dashed border-brand-orange';
   }
   return bar.isCurrent || active ? 'bg-brand-orange' : 'bg-brand-orange/35';
}

// 말풍선 폭(약 130px)의 절반이 화면 끝에 닿는 막대들. 좁은 화면에서만 적용된다. (UsageTooltip 참고)
function alignOf(index: number, total: number, monthly: boolean): TooltipAlign {
   if (index < 2) return 'start';
   if (index >= total - (monthly ? 2 : 4)) return 'end';
   return 'center';
}

// 막대그래프. 기간은 모르고 막대 목록만 받아 그린다. 기록이 모두 0이면 막대 대신 빈 상태 안내를 보여 준다.
export function UsageBarChart({ bars, mode }: { bars: UsageBar[]; mode: UsageMode }) {
   // 마우스가 올라간 막대와 키보드 포커스가 있는 막대를 따로 둔다. 마우스가 떠나도 포커스 막대의 말풍선은 남는다.
   const [pointerKey, setPointerKey] = useState<string | null>(null);
   const [focusKey, setFocusKey] = useState<string | null>(null);
   const activeKey = pointerKey ?? focusKey;
   const maxValue = Math.max(0, ...bars.map((bar) => bar.count));
   const empty = maxValue === 0;
   const { top, ticks } = getChartScale(maxValue);
   const monthly = mode === 'monthly';

   return (
      <div className="mt-6 flex">
         <div aria-hidden className="relative h-60 w-9 shrink-0 text-[11px] text-black/40">
            {ticks.map((tick) => (
               <span
                  key={tick}
                  className="absolute right-3 translate-y-1/2 leading-none"
                  style={{ bottom: `${(tick / top) * 100}%` }}
               >
                  {tick.toLocaleString('ko-KR')}
               </span>
            ))}
         </div>

         <div className="relative mb-9 h-60 min-w-0 flex-1">
            {ticks.map((tick) => (
               <div
                  key={tick}
                  aria-hidden
                  className="border-brand-line absolute inset-x-0 border-t border-dotted"
                  style={{ bottom: `${(tick / top) * 100}%` }}
               />
            ))}

            <ol
               aria-label={monthly ? '월별 AI 사용 횟수' : '일별 AI 사용 횟수'}
               className={`absolute inset-0 flex ${monthly ? 'gap-1.5 sm:gap-4' : 'gap-px sm:gap-1'}`}
            >
               {bars.map((bar, index) => {
                  const active = !empty && activeKey === bar.key;
                  const height = `${(bar.count / top) * 100}%`;
                  const inProgress = monthly && bar.isCurrent;
                  return (
                     <li
                        key={bar.key}
                        // 기록이 없으면 보여 줄 말풍선도 없어서, 포커스가 어디 있는지 알 수 없으므로 Tab 순서에서 뺀다.
                        tabIndex={empty ? -1 : 0}
                        aria-label={`${bar.tooltipTitle} ${bar.count}회${bar.tooltipNote ? ` ${bar.tooltipNote}` : ''}`}
                        onMouseEnter={() => setPointerKey(bar.key)}
                        onMouseLeave={() => setPointerKey(null)}
                        onFocus={() => setFocusKey(bar.key)}
                        onBlur={() => setFocusKey(null)}
                        className="relative h-full min-w-0 flex-1 outline-none"
                     >
                        <div
                           className={`absolute inset-x-0 bottom-0 rounded-t-sm sm:rounded-t ${monthly ? 'mx-auto max-w-16' : ''} ${barClass(mode, bar, active)}`}
                           style={{ height, minHeight: bar.count > 0 ? 2 : 0 }}
                        />

                        {inProgress && !empty && !active && (
                           <span
                              className="border-brand-orange text-brand-orange absolute left-1/2 -translate-x-1/2 rounded-full border bg-white px-2 py-0.5 text-[10px] leading-none font-bold whitespace-nowrap"
                              style={{ bottom: `calc(${height} + 6px)` }}
                           >
                              진행 중
                           </span>
                        )}

                        {active && (
                           <UsageTooltip
                              bar={bar}
                              bottom={`calc(${height} + ${TOOLTIP_GAP}px)`}
                              align={alignOf(index, bars.length, monthly)}
                           />
                        )}

                        {bar.showAxisLabel && (
                           <span
                              aria-hidden
                              className={`absolute top-full left-1/2 mt-3 -translate-x-1/2 text-[10px] whitespace-nowrap sm:text-[11px] ${
                                 bar.showAxisLabelOnMobile ? '' : 'max-sm:hidden'
                              } ${!monthly && bar.isCurrent ? 'font-bold text-black/70' : 'text-black/40'}`}
                           >
                              {bar.axisLabel}
                           </span>
                        )}
                     </li>
                  );
               })}
            </ol>

            {empty && (
               <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-black/5 text-black/30">
                     <ChartColumn className="size-6" aria-hidden />
                  </span>
                  <p className="mt-3 text-sm font-bold text-black">아직 사용 기록이 없어요</p>
                  <p className="mt-1 text-xs text-black/40">AI 초안이 만들어지면 여기에 쌓여요</p>
               </div>
            )}
         </div>
      </div>
   );
}
