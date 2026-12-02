import type { UsageBar } from '../model/usageBars';

export type TooltipAlign = 'start' | 'center' | 'end';

const BUBBLE_POSITION: Record<TooltipAlign, string> = {
   start: 'left-0 -translate-x-4 md:-translate-x-1/2',
   center: 'left-0 -translate-x-1/2',
   end: 'right-0 translate-x-4 md:right-auto md:left-0 md:-translate-x-1/2',
};

const ARROW_POSITION: Record<TooltipAlign, string> = {
   start: 'left-3 md:left-1/2 md:-translate-x-1/2',
   center: 'left-1/2 -translate-x-1/2',
   end: 'right-3 md:right-auto md:left-1/2 md:-translate-x-1/2',
};

// 막대 위에 뜨는 말풍선. 기본은 막대 가운데에 놓는다.
// 폭이 좁은 화면(md 미만)에서만 양 끝 막대의 말풍선을 화면 밖으로 나가지 않게 한쪽으로 밀고, 화살표는 계속 막대를 가리킨다.
export function UsageTooltip({
   bar,
   bottom,
   align,
}: {
   bar: UsageBar;
   bottom: string;
   align: TooltipAlign;
}) {
   return (
      <div className="pointer-events-none absolute left-1/2 z-20 w-0" style={{ bottom }}>
         <div
            className={`absolute bottom-0 w-max rounded-xl bg-[#2B2420] px-3.5 py-2.5 text-center text-xs leading-relaxed text-white shadow-lg ${BUBBLE_POSITION[align]}`}
         >
            <p className="font-medium">{bar.tooltipTitle}</p>
            <p>
               <b>{bar.count.toLocaleString('ko-KR')}회</b>
               {bar.tooltipNote && <span className="text-[#F4A07A]"> {bar.tooltipNote}</span>}
            </p>
            <span
               aria-hidden
               className={`absolute -bottom-1 size-2 rotate-45 bg-[#2B2420] ${ARROW_POSITION[align]}`}
            />
         </div>
      </div>
   );
}
