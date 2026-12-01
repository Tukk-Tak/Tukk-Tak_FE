'use client';

import type { ReactNode } from 'react';
import type { MemberProfile } from '@/entities/user/types';
import { Button } from '@/shared/ui/Button';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { FormField } from '@/shared/ui/FormField';
import { Input } from '@/shared/ui/Input';
import { ReadOnlyField } from '@/shared/ui/ReadOnlyField';
import { Switch } from '@/shared/ui/Switch';
import { ADDRESS_MAX_LENGTH, useProfileEditForm } from '../model/useProfileEditForm';
import { NicknameEditField } from './NicknameEditField';

const CARD_CLASS = 'rounded-2xl border border-brand-line bg-white p-6 sm:p-8';

// 동의 한 줄. 왼쪽에 이름, 오른쪽에 스위치가 있다.
function ConsentRow({ id, title, children }: { id: string; title: string; children: ReactNode }) {
   return (
      <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
         <p id={id} className="text-sm font-bold text-brand-brown">
            {title}
         </p>
         {children}
      </div>
   );
}

// 회원 정보 수정 폼. 이름·이메일은 바꿀 수 없고, 닉네임/사업장명·전화번호·주소·AI 사용 동의를 고칠 수 있다.
// 개인정보 이용 동의는 필수라서 켜진 채 바꿀 수 없다. 저장하면 조회 화면으로, 취소하면 저장 없이 조회 화면으로 돌아간다.
// 요청 중에는 입력과 취소를 막는다. (취소로 화면이 사라지면 중복 제출 방지가 풀리고, 요청 후 고친 입력이 응답과 어긋난다.)
export function ProfileEditForm({ profile }: { profile: MemberProfile }) {
   const form = useProfileEditForm(profile);
   const { values } = form;

   return (
      <form
         noValidate
         aria-busy={form.pending}
         onSubmit={(event) => {
            event.preventDefault();
            void form.submit();
         }}
         className="mt-8"
      >
         <section className={CARD_CLASS}>
            <h2 className="text-sm font-bold text-brand-brown">기본 정보</h2>

            <div className="mt-5 grid gap-6 sm:grid-cols-2">
               <ReadOnlyField id="name" label="이름" value={profile.name} />
               <ReadOnlyField id="email" label="이메일" value={profile.email} />
            </div>

            <div className="mt-6">
               <NicknameEditField
                  value={values.nickname}
                  changed={form.nickname.changed}
                  formatError={form.nickname.formatError}
                  touched={form.nickname.touched}
                  check={form.nickname.check}
                  readOnly={form.pending}
                  onChange={form.nickname.onChange}
                  onBlur={form.nickname.onBlur}
               />
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
               <FormField label="개인 전화번호" htmlFor="phone" required labelTone="brown">
                  <Input
                     id="phone"
                     name="phone"
                     type="tel"
                     inputMode="tel"
                     autoComplete="tel"
                     tone="brown"
                     placeholder="010-0000-0000"
                     value={values.phone}
                     readOnly={form.pending}
                     invalid={form.phone.touched && Boolean(form.phone.error)}
                     aria-describedby="phone-message"
                     onChange={(event) => form.phone.onChange(event.target.value)}
                     onBlur={form.phone.onBlur}
                  />
                  {form.phone.touched && form.phone.error && (
                     <FieldMessage id="phone-message" tone="error">
                        {form.phone.error}
                     </FieldMessage>
                  )}
               </FormField>

               <FormField label="업장 전화번호" htmlFor="businessPhone" labelTone="brown">
                  <Input
                     id="businessPhone"
                     name="businessPhone"
                     type="tel"
                     inputMode="tel"
                     tone="brown"
                     placeholder="02-000-0000"
                     value={values.businessPhone}
                     readOnly={form.pending}
                     invalid={form.businessPhone.touched && Boolean(form.businessPhone.error)}
                     aria-describedby="business-phone-message"
                     onChange={(event) => form.businessPhone.onChange(event.target.value)}
                     onBlur={form.businessPhone.onBlur}
                  />
                  {form.businessPhone.touched && form.businessPhone.error && (
                     <FieldMessage id="business-phone-message" tone="error">
                        {form.businessPhone.error}
                     </FieldMessage>
                  )}
               </FormField>
            </div>

            <div className="mt-6">
               <FormField label="업장 주소" htmlFor="address" labelTone="brown">
                  <Input
                     id="address"
                     name="address"
                     autoComplete="street-address"
                     tone="brown"
                     maxLength={ADDRESS_MAX_LENGTH}
                     placeholder="업장 주소를 입력해 주세요"
                     value={values.address}
                     readOnly={form.pending}
                     onChange={(event) => form.onAddressChange(event.target.value)}
                  />
               </FormField>
            </div>
         </section>

         <section className={`${CARD_CLASS} mt-6`}>
            <ConsentRow id="privacy-consent-title" title="개인정보 이용 동의 (필수)">
               {/* 필수 동의라서 켜진 채 바꿀 수 없다. 서버에도 보내지 않는다. */}
               <Switch
                  checked
                  disabled
                  onChange={() => undefined}
                  labelledBy="privacy-consent-title"
               />
            </ConsentRow>
            <div className="border-t border-brand-line" />
            <ConsentRow id="ai-consent-title" title="AI 사용 동의">
               <Switch
                  checked={values.aiUsageAgreed}
                  disabled={form.pending}
                  onChange={form.onConsentChange}
                  labelledBy="ai-consent-title"
               />
            </ConsentRow>
         </section>

         {form.formError && <FieldMessage tone="error">{form.formError}</FieldMessage>}

         <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" size="form" disabled={form.pending} onClick={form.cancel}>
               취소
            </Button>
            <Button type="submit" size="form" disabled={!form.canSave}>
               {form.pending ? '저장 중' : '저장'}
            </Button>
         </div>
      </form>
   );
}
