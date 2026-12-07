// AI 초안을 만드는 동안 사이트가 들어갈 자리를 보여 주는 뼈대. 실제 초안의 줄 구성(히어로, 소개, 메뉴, 위치·연락처)을 흉내 낸다.
function Bar({ className }: { className: string }) {
   return <span className={`block animate-pulse rounded-full bg-black/5 ${className}`} />;
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
   return (
      <div className="rounded-xl border border-brand-line/60 px-7 py-6">
         <p className="text-[10px] font-bold tracking-widest text-black/25">{label}</p>
         <div className="mt-4 space-y-3">{children}</div>
      </div>
   );
}

// still: 실패처럼 더 이상 기다리지 않을 때는 깜빡임을 멈춘다.
export function DraftSkeleton({ still = false }: { still?: boolean }) {
   return (
      <div
         aria-hidden
         className={`mt-4 overflow-hidden rounded-2xl border border-brand-line bg-white ${still ? '**:animate-none' : ''}`}
      >
         <div className="flex items-center justify-between border-b border-brand-line/60 px-8 py-5">
            <Bar className="h-2.5 w-24" />
            <Bar className="h-2.5 w-44" />
         </div>
         <div className="space-y-4 p-5">
            <Block label="HERO">
               <Bar className="h-2.5 w-2/3" />
               <Bar className="h-2.5 w-1/2" />
            </Block>
            <Block label="소개">
               <Bar className="h-2.5 w-2/3" />
               <Bar className="h-2.5 w-1/2" />
            </Block>
            <Block label="메뉴">
               <div className="grid grid-cols-3 gap-4">
                  <span className="block h-11 animate-pulse rounded-lg bg-black/5" />
                  <span className="block h-11 animate-pulse rounded-lg bg-black/5" />
                  <span className="block h-11 animate-pulse rounded-lg bg-black/5" />
               </div>
            </Block>
            <Block label="위치 · 연락처">
               <Bar className="h-2.5 w-2/3" />
               <Bar className="h-2.5 w-1/2" />
            </Block>
         </div>
      </div>
   );
}
