export type SiteFilter = 'all' | 'published' | 'draft';

const FILTERS: { id: SiteFilter; label: string }[] = [
   { id: 'all', label: '전체' },
   { id: 'published', label: '배포됨' },
   { id: 'draft', label: '저장 중' },
];

interface SiteFilterTabsProps {
   value: SiteFilter;
   counts: Record<SiteFilter, number>;
   onChange: (filter: SiteFilter) => void;
}

// 상태별로 골라 보는 버튼. 괄호 안은 해당하는 카드 수이다.
export function SiteFilterTabs({ value, counts, onChange }: SiteFilterTabsProps) {
   return (
      <div role="group" aria-label="사이트 상태" className="flex flex-wrap gap-2">
         {FILTERS.map(({ id, label }) => (
            <button
               key={id}
               type="button"
               aria-pressed={value === id}
               onClick={() => onChange(id)}
               className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors ${
                  value === id
                     ? 'border-brand-orange bg-brand-orange-light/40 font-bold text-brand-orange'
                     : 'border-brand-line text-black/60 hover:border-brand-orange'
               }`}
            >
               {label}({counts[id]})
            </button>
         ))}
      </div>
   );
}
