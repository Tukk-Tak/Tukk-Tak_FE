import { Lock } from 'lucide-react';
import { FieldMessage } from './FieldMessage';
import { FormField } from './FormField';
import { Input } from './Input';

interface ReadOnlyFieldProps {
   id: string;
   label: string;
   value: string;
   // 입력 칸 아래의 안내 문구 (선택)
   hint?: string;
}

// 바꿀 수 없는 항목(이름, 이메일, 대표자명). 회색 읽기 전용 칸에 자물쇠 아이콘을 붙여 잠겨 있음을 알려 준다.
export function ReadOnlyField({ id, label, value, hint }: ReadOnlyFieldProps) {
   return (
      <FormField label={label} htmlFor={id} labelTone="brown">
         <div className="relative">
            <Input
               id={id}
               name={id}
               tone="brown"
               readOnly
               value={value}
               aria-describedby={hint ? `${id}-hint` : undefined}
               className="pr-12"
            />
            <Lock
               aria-hidden
               className="pointer-events-none absolute inset-y-0 right-5 my-auto size-4 text-black/30"
            />
         </div>
         {hint && <FieldMessage id={`${id}-hint`}>{hint}</FieldMessage>}
      </FormField>
   );
}
