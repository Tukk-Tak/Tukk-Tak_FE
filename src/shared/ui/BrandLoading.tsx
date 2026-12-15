import { BatSpinner } from './BatSpinner';

// 화면 전체를 대신하는 큰 로딩 표시. 방망이 아래에 무엇을 기다리는지 글자로 알려 준다.
export function BrandLoading({ label }: { label: string }) {
   return (
      <div role="status" className="flex flex-col items-center gap-4">
         <BatSpinner className="size-25" />
         <p className="text-[13px] font-medium text-[#8A7A6A]">{label}</p>
      </div>
   );
}
