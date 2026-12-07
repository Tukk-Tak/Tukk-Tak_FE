import { Sparkles } from 'lucide-react';

const TABS = ['사이트 테마', '섹션 구조', '요소 편집'];

// AI 초안을 확인하는 동안의 오른쪽 패널. 아직 편집할 수 없어서 탭은 꺼져 있고, 안내만 보여 준다.
// loading: 초안을 만드는 중이면 아래에 뼈대 막대를 함께 보여 준다.
export function DraftPanelPlaceholder({ message, loading }: { message: string; loading: boolean }) {
   return (
      <aside className="flex w-92.5 shrink-0 flex-col border-l border-brand-line bg-white">
         <div aria-hidden className="flex border-b border-brand-line">
            {TABS.map((label) => (
               <span
                  key={label}
                  className="flex-1 cursor-not-allowed border-b-2 border-transparent py-4 text-center text-sm font-medium text-[#A6A09B]/70"
               >
                  {label}
               </span>
            ))}
         </div>
         <div className="flex flex-1 flex-col items-center justify-center gap-3 px-10 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-brand-orange-light text-brand-orange">
               <Sparkles aria-hidden className="size-5" />
            </span>
            {/* 만드는 중에서 완성·실패로 문구가 바뀌면 화면 읽기 프로그램이 읽어 준다. */}
            <p
               role="status"
               className="text-xs font-bold break-keep whitespace-pre-line text-black/60"
            >
               {message}
            </p>
            {loading && (
               <div aria-hidden className="mt-4 w-full space-y-2.5">
                  <span className="block h-2.5 animate-pulse rounded-full bg-black/5" />
                  <span className="block h-2.5 w-4/5 animate-pulse rounded-full bg-black/5" />
                  <span className="block h-2.5 w-3/5 animate-pulse rounded-full bg-black/5" />
               </div>
            )}
         </div>
      </aside>
   );
}
