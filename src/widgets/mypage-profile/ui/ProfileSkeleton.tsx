import { ROW_CLASS } from './profileLayout';

const ROW_COUNT = 7;

// 회원 정보를 불러오는 동안 보이는 자리 표시. 계정 정보 카드의 행 모양을 따라 그려서 불러온 뒤 화면이 덜 흔들린다.
export function ProfileSkeleton() {
   return (
      <div role="status">
         <span className="sr-only">회원 정보를 불러오는 중이에요</span>
         <div
            aria-hidden
            className="mt-4 animate-pulse divide-y divide-brand-line overflow-hidden rounded-2xl border border-brand-line bg-white"
         >
            {Array.from({ length: ROW_COUNT }, (_, index) => (
               <div key={index} className={ROW_CLASS}>
                  <div className="h-3 w-12 rounded bg-field-readonly" />
                  <div className="h-4 w-1/3 rounded bg-field-readonly" />
               </div>
            ))}
         </div>
      </div>
   );
}
