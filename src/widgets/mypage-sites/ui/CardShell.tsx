import type { ReactNode } from 'react';

interface CardShellProps {
   thumbnail: ReactNode;
   title: string;
   badge: ReactNode;
   dateText: string;
   note?: string | null; // 배포 주소나 안내 한 줄
   actions: ReactNode;
   corner?: ReactNode; // 카드 오른쪽 위에 겹쳐 놓는 버튼 (삭제)
}

// 내 사이트 카드의 공통 틀. 위에는 작은 화면 모양의 썸네일, 아래에는 제목·상태·날짜와 버튼을 둔다.
export function CardShell({
   thumbnail,
   title,
   badge,
   dateText,
   note,
   actions,
   corner,
}: CardShellProps) {
   return (
      <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-brand-line bg-white">
         <div className="relative aspect-[5/2] border-b border-brand-line bg-brand-orange-light/20 px-3 pt-3">
            <div className="size-full overflow-hidden rounded-t-lg border border-b-0 border-brand-line bg-white">
               {thumbnail}
            </div>
            {corner && <div className="absolute top-4 right-4">{corner}</div>}
         </div>
         <div className="flex flex-1 flex-col p-4">
            <div className="flex items-start justify-between gap-2">
               <h2 className="min-w-0 truncate text-base font-bold text-black">{title}</h2>
               <span className="shrink-0">{badge}</span>
            </div>
            <p className="mt-1 text-xs text-black/40">{dateText}</p>
            {/* 안내 문구가 없는 카드도 버튼 높이가 맞게 자리를 비워 둔다. */}
            <p className="mt-3 min-h-4 truncate text-xs text-black/60">{note}</p>
            <div className="mt-4 flex gap-2">{actions}</div>
         </div>
      </article>
   );
}
