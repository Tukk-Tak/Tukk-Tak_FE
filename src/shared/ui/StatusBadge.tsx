export type StatusBadgeTone =
   'gray' | 'green' | 'red' | 'red-outline' | 'orange' | 'orange-outline';

// 테두리가 없는 색도 투명 테두리를 두어, 테두리가 있는 배지와 크기가 같게 한다.
const TONE_CLASS: Record<StatusBadgeTone, string> = {
   gray: 'border-transparent bg-black/5 text-[#79716B]',
   green: 'border-transparent bg-green-100 text-green-700',
   red: 'border-transparent bg-red-100 text-red-700',
   'red-outline': 'border-red-500 bg-white text-red-600',
   orange: 'border-transparent bg-brand-orange-light text-brand-orange',
   'orange-outline': 'border-brand-orange bg-white text-brand-orange',
};

// 상태를 보여 주는 알약 모양 배지. 무엇의 상태인지는 모르고 색과 내용만 받는다.
export function StatusBadge({
   tone,
   children,
}: {
   tone: StatusBadgeTone;
   children: React.ReactNode;
}) {
   return (
      <span
         className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] leading-none font-bold whitespace-nowrap ${TONE_CLASS[tone]}`}
      >
         {children}
      </span>
   );
}
