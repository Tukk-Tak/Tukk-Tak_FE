import { Lock } from 'lucide-react';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';

// 바꿀 수 없는 항목(이름, 이메일). 회색 읽기 전용 칸에 자물쇠 아이콘을 붙여 잠겨 있음을 알려 준다.
export function ReadOnlyField({ id, label, value }: { id: string; label: string; value: string }) {
   return (
      <FormField label={label} htmlFor={id} labelTone="brown">
         <div className="relative">
            <Input id={id} name={id} tone="brown" readOnly value={value} className="pr-12" />
            <Lock
               aria-hidden
               className="pointer-events-none absolute inset-y-0 right-5 my-auto size-4 text-black/30"
            />
         </div>
      </FormField>
   );
}
