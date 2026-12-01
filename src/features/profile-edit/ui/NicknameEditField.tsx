import { Check } from 'lucide-react';
import { NICKNAME_MAX_LENGTH } from '@/entities/user/model/nickname';
import type { NicknameCheckState } from '@/entities/user/model/useNicknameCheck';
import { Button } from '@/shared/ui/Button';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';

interface NicknameEditFieldProps {
   value: string;
   // 처음 불러온 닉네임에서 바꿨는지. 바꾸지 않았다면 중복확인이 필요 없다.
   changed: boolean;
   // 입력값 자체의 형식 오류. 입력 칸을 벗어난 뒤(touched)에만 화면에 보여준다.
   formatError?: string;
   touched: boolean;
   check: NicknameCheckState;
   readOnly: boolean;
   onChange: (value: string) => void;
   onBlur: () => void;
}

// 회원 정보 수정의 닉네임/사업장명 입력. 입력 칸 옆(바깥)에 "중복확인" 버튼이 있다.
// 아래 줄은 왼쪽에 안내·오류, 오른쪽에 "사용할 수 있는 이름이에요"를 둔다. 닉네임을 바꾸지 않았다면 처음부터 사용할 수 있는 이름으로 본다.
export function NicknameEditField({
   value,
   changed,
   formatError,
   touched,
   check,
   readOnly,
   onChange,
   onBlur,
}: NicknameEditFieldProps) {
   const rejected = check.status === 'rejected';
   const available = !changed || check.status === 'available';
   const showFormatError = touched && Boolean(formatError);
   // 형식이 맞는데 중복확인을 하지 않은 채 입력 칸을 벗어난 경우
   const needsCheck = changed && touched && !formatError && check.status === 'idle';

   let message: string | undefined;
   if (rejected) message = check.message ?? undefined;
   else if (showFormatError) message = formatError;
   else if (needsCheck) message = '중복확인을 해주세요';

   return (
      <FormField label="닉네임/사업장명" htmlFor="nickname" required labelTone="brown">
         <div className="flex gap-2">
            <Input
               id="nickname"
               name="nickname"
               tone="brown"
               value={value}
               readOnly={readOnly}
               invalid={rejected || showFormatError || needsCheck}
               aria-describedby="nickname-message"
               className="min-w-0 flex-1"
               onChange={(event) => onChange(event.target.value)}
               onBlur={onBlur}
            />
            <Button
               variant="outline"
               size="field"
               className="w-22"
               disabled={!changed || Boolean(formatError) || check.checking || available}
               onClick={() => check.check(value)}
            >
               {check.checking ? '확인 중' : '중복확인'}
            </Button>
         </div>

         <div id="nickname-message" className="flex items-start justify-between gap-3">
            {message ? (
               <FieldMessage tone="error">{message}</FieldMessage>
            ) : (
               <FieldMessage>공백 없이 {NICKNAME_MAX_LENGTH}자 이내</FieldMessage>
            )}
            {available && !message && (
               <FieldMessage tone="success" className="flex shrink-0 items-center gap-1 font-bold">
                  <Check aria-hidden className="size-3.5" strokeWidth={3} />
                  사용할 수 있는 이름이에요
               </FieldMessage>
            )}
         </div>
      </FormField>
   );
}
