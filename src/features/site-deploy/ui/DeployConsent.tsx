import { useId } from 'react';
import { Checkbox } from '@/shared/ui/Checkbox';

interface DeployConsentProps {
   checked: boolean;
   disabled: boolean;
   onChange: (checked: boolean) => void;
}

// 배포하기 전에 알아야 할 것. 확인 모달을 한 번 더 띄우는 대신 이 체크로 동의를 받는다.
export function DeployConsent({ checked, disabled, onChange }: DeployConsentProps) {
   const noticeId = useId();

   return (
      <div className="rounded-xl bg-brand-orange-light/50 px-4 py-3">
         <Checkbox
            checked={checked}
            disabled={disabled}
            aria-required
            aria-describedby={noticeId}
            onChange={(event) => onChange(event.target.checked)}
            className="font-bold"
         >
            아래 내용을 확인했어요
         </Checkbox>
         <ul
            id={noticeId}
            className="mt-2 list-disc space-y-1 pl-5 text-xs break-keep text-black/60"
         >
            <li>배포한 뒤에는 주소를 바꿀 수 없어요.</li>
            <li>배포하면 동시에 배포할 수 있는 개수 1개를 사용해요.</li>
            <li>구독이 만료되면 한 달 뒤까지만 공개돼요. 계속 공개하려면 구독을 연장해 주세요.</li>
         </ul>
      </div>
   );
}
