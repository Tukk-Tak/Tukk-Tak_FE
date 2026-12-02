// 아직 만들지 않은 관리자 화면의 본문 자리. 각 화면을 만들 때 이 컴포넌트를 실제 내용으로 바꾼다.
export function AdminPlaceholder({ title }: { title: string }) {
   return (
      <div>
         <h1 className="text-2xl font-bold text-black md:text-3xl">{title}</h1>
         <div className="border-brand-line mt-8 rounded-2xl border border-dashed px-6 py-16 text-center">
            <p className="text-sm text-black/40">준비 중이에요.</p>
         </div>
      </div>
   );
}
