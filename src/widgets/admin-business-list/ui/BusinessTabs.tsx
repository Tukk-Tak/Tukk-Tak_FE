import type { VerificationCounts, VerificationStatus } from '@/entities/admin-business';

const TABS: { id: VerificationStatus | null; label: string; countKey: keyof VerificationCounts }[] =
   [
      { id: null, label: '전체', countKey: 'total' },
      { id: 'REJECTED', label: '반려', countKey: 'rejected' },
      { id: 'ERROR', label: '오류', countKey: 'error' },
   ];

interface BusinessTabsProps {
   value: VerificationStatus | null;
   counts: VerificationCounts | null; // 아직 모르면 괄호 없이 이름만 보여 준다
   onChange: (status: VerificationStatus | null) => void;
}

// 상태별로 골라 보는 탭. 괄호 안은 해당하는 내역 수이다.
export function BusinessTabs({ value, counts, onChange }: BusinessTabsProps) {
   return (
      <div role="group" aria-label="인증 결과" className="border-brand-line flex border-b">
         {TABS.map(({ id, label, countKey }) => (
            <button
               key={countKey}
               type="button"
               aria-pressed={value === id}
               onClick={() => onChange(id)}
               className={`-mb-px cursor-pointer border-b-2 px-5 py-3 text-sm font-bold ${
                  value === id
                     ? 'border-brand-orange text-brand-orange'
                     : 'border-transparent text-black/40 hover:text-black/70'
               }`}
            >
               {label}
               {counts && `(${counts[countKey].toLocaleString('ko-KR')})`}
            </button>
         ))}
      </div>
   );
}
