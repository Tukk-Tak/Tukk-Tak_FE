// 불러오는 동안 보이는 자리 표시
export function CardSkeleton() {
   return (
      <div role="status">
         <span className="sr-only">현재 플랜을 불러오는 중이에요</span>
         <div aria-hidden className="bg-field-readonly h-40 animate-pulse rounded-2xl" />
      </div>
   );
}

export function TableSkeleton() {
   return (
      <div role="status">
         <span className="sr-only">결제 내역을 불러오는 중이에요</span>
         <div aria-hidden className="animate-pulse space-y-2">
            {[0, 1, 2].map((row) => (
               <div key={row} className="bg-field-readonly h-16 rounded-xl" />
            ))}
         </div>
      </div>
   );
}

// 화면 전체의 자리 표시 (페이지의 Suspense에서 쓴다.)
export function PaymentsSkeleton() {
   return (
      <div className="mt-8 space-y-10">
         <CardSkeleton />
         <TableSkeleton />
      </div>
   );
}
