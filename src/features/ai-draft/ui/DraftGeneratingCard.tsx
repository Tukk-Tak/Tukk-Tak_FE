import Link from 'next/link';
import { MY_SITES_PATH } from '@/shared/config/routes';
import { BatSpinner } from '@/shared/ui/BatSpinner';

// AI 초안을 만드는 동안 캔버스 위에 보여 주는 안내 카드. 기다리지 않고 다른 곳으로 가도 되고, 완성되면 알림이 온다.
export function DraftGeneratingCard() {
   return (
      <section
         role="status"
         className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-brand-line bg-white px-6 py-5 shadow-sm"
      >
         <BatSpinner className="size-10 shrink-0" />
         <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-black">AI가 초안을 만들고 있어요</h2>
            <p className="mt-0.5 text-xs text-black/50">
               다른 작업을 하셔도 괜찮아요. 완성되면 알림으로 알려드릴게요.
            </p>
         </div>
         <Link
            href={MY_SITES_PATH}
            className="shrink-0 text-sm font-bold text-brand-orange hover:underline"
         >
            다른 작업 하러 가기
         </Link>
      </section>
   );
}
