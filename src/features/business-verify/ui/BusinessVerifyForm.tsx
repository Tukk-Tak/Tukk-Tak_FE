'use client';

import { LoaderCircle } from 'lucide-react';
import type { MemberBusiness } from '@/entities/user/types';
import { maxOpenDate } from '@/shared/lib/businessNumber';
import { Button } from '@/shared/ui/Button';
import { DateInput } from '@/shared/ui/DateInput';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { ReadOnlyField } from '@/shared/ui/ReadOnlyField';
import { useBusinessVerifyForm } from '../model/useBusinessVerifyForm';

interface BusinessVerifyFormProps {
   // 대표자명으로 보여 줄 회원 이름. 이름과 같아야 인증되므로 바꿀 수 없다.
   memberName: string;
   onVerified: (business: MemberBusiness) => void;
   onUnchanged: () => void;
}

// 마이페이지 "사업자 정보 입력" 카드. 사업자 등록번호와 개업일자를 입력해 국세청 정보와 대조한다.
// 인증 중에는 안내 문구를 보여 주고 입력을 막는다. 실패하면 서버 문구를 위쪽 박스에 보여 준다.
export function BusinessVerifyForm({
   memberName,
   onVerified,
   onUnchanged,
}: BusinessVerifyFormProps) {
   const form = useBusinessVerifyForm({ onVerified, onUnchanged });
   const { values } = form;

   return (
      <form
         noValidate
         aria-busy={form.pending}
         onSubmit={(event) => {
            event.preventDefault();
            void form.submit();
         }}
         className="rounded-2xl border border-brand-line bg-white p-6 sm:p-8"
      >
         <h2 className="text-sm font-bold text-brand-brown">사업자 정보 입력</h2>

         {form.pending && (
            <p
               role="status"
               className="mt-5 rounded-lg bg-brand-orange-light px-4 py-3 text-sm font-bold text-brand-brown"
            >
               국세청에서 확인하고 있어요. 잠시만 기다려주세요.
            </p>
         )}
         {!form.pending && form.formError && (
            <p
               role="alert"
               className="bg-state-error/10 mt-5 rounded-lg px-4 py-3 text-sm text-state-error"
            >
               {form.formError}
            </p>
         )}

         <div className="mt-5 space-y-6">
            <FormField label="사업자 등록번호" htmlFor="businessNumber" required labelTone="brown">
               <Input
                  id="businessNumber"
                  name="businessNumber"
                  inputMode="numeric"
                  tone="brown"
                  placeholder="000-00-00000"
                  value={values.businessNumber}
                  readOnly={form.pending}
                  invalid={Boolean(form.numberError)}
                  aria-describedby="businessNumber-message"
                  onChange={(event) => form.onNumberChange(event.target.value)}
                  onBlur={form.onNumberBlur}
               />
               {form.numberError && (
                  <FieldMessage id="businessNumber-message" tone="error">
                     {form.numberError}
                  </FieldMessage>
               )}
            </FormField>

            <FormField label="개업일자" htmlFor="openDate" required labelTone="brown">
               <DateInput
                  id="openDate"
                  name="openDate"
                  tone="brown"
                  max={maxOpenDate()}
                  value={values.openDate}
                  readOnly={form.pending}
                  invalid={Boolean(form.dateError)}
                  aria-describedby="openDate-message"
                  // 읽기 전용이어도 달력은 열리므로, 인증 중에는 눌리지 않게 막는다.
                  className={form.pending ? 'pointer-events-none' : ''}
                  onChange={(event) => form.onDateChange(event.target.value)}
                  onBlur={form.onDateBlur}
               />
               {form.dateError && (
                  <FieldMessage id="openDate-message" tone="error">
                     {form.dateError}
                  </FieldMessage>
               )}
            </FormField>

            <ReadOnlyField
               id="ceoName"
               label="대표자명"
               value={memberName}
               hint="회원 이름과 같아야 해요. 이름은 바꿀 수 없어요."
            />
         </div>

         <div className="mt-6 flex items-center justify-between gap-4 border-t border-brand-line pt-6">
            <p className="text-xs text-black/50">국세청 정보와 대조해 바로 확인해드려요.</p>
            <Button type="submit" size="form" disabled={!form.canSubmit} className="shrink-0 gap-2">
               {form.pending ? (
                  <>
                     <LoaderCircle aria-hidden className="size-4 animate-spin" />
                     확인 중
                  </>
               ) : (
                  '인증하기'
               )}
            </Button>
         </div>
      </form>
   );
}
