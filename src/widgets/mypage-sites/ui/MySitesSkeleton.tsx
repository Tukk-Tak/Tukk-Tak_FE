// 목록을 불러오는 동안의 자리 표시
export function MySitesSkeleton() {
   return (
      <div role="status" aria-label="내 사이트를 불러오는 중" className="mt-8">
         <ul aria-hidden className="grid animate-pulse gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((key) => (
               <li key={key} className="overflow-hidden rounded-2xl border border-brand-line">
                  <div className="aspect-[5/2] bg-black/5" />
                  <div className="space-y-3 p-4">
                     <div className="h-4 w-1/2 rounded bg-black/5" />
                     <div className="h-3 w-1/3 rounded bg-black/5" />
                     <div className="h-9 w-16 rounded-lg bg-black/5" />
                  </div>
               </li>
            ))}
         </ul>
      </div>
   );
}
