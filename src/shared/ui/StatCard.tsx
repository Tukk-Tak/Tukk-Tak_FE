interface StatCardProps {
   label: string;
   value: string; // 단위까지 붙인 값 ('128명', '9,900원')
   description?: string;
}

// 큰 숫자 하나를 보여 주는 카드.
export function StatCard({ label, value, description }: StatCardProps) {
   return (
      <div className="border-brand-line rounded-2xl border bg-white px-6 py-6">
         <p className="text-xs font-bold text-[#79716B]">{label}</p>
         <p className="mt-3 text-3xl font-extrabold text-black sm:text-4xl">{value}</p>
         {description && <p className="mt-2 text-xs text-black/40">{description}</p>}
      </div>
   );
}
