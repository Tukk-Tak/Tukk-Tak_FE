import { Checkbox } from '@/shared/ui/Checkbox';

const NOTICES = ['환불되지 않아요', '자동으로 연장되지 않아요', '연장은 직접 눌러야 해요'];

interface TermsAgreementProps {
   checked: boolean;
   disabled: boolean;
   onChange: (checked: boolean) => void;
   extension?: boolean;
   // 새 이용권이 오늘이 아니라 나중에 시작하는지. 환불되지 않는 결제라 즉시 시작한다고 안내하지 않는다.
   startsLater?: boolean;
}

// 결제 약관 확인. 체크해야 결제할 수 있다.
export function TermsAgreement({
   checked,
   disabled,
   onChange,
   extension = false,
   startsLater = false,
}: TermsAgreementProps) {
   const effect = extension
      ? '결제 즉시 이용 기간이 연장되며'
      : startsLater
        ? '위의 이용 시작일부터 이용할 수 있으며'
        : '결제 즉시 이용이 시작되며';

   return (
      <section className="rounded-xl border border-brand-line p-5">
         <Checkbox
            checked={checked}
            disabled={disabled}
            onChange={(event) => onChange(event.target.checked)}
         >
            <span className="font-bold text-brand-brown">결제 약관을 확인했어요</span>
         </Checkbox>

         <p className="mt-3 rounded-lg bg-field-disabled px-4 py-3 text-xs text-black/60">
            {effect}, 결제 완료 후에는 환불되지 않아요.
         </p>
         <ul className="mt-3 space-y-1 text-xs text-black/60">
            {NOTICES.map((notice) => (
               <li key={notice}>· {notice}</li>
            ))}
         </ul>
      </section>
   );
}
