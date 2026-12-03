'use client';

import type { AuthProvider } from '@/entities/user/types';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { ConfirmModal } from '@/shared/ui/ConfirmModal';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { FormField } from '@/shared/ui/FormField';
import { GoogleSignInButton } from '@/shared/ui/GoogleSignInButton';
import { Input } from '@/shared/ui/Input';
import { useWithdrawForm } from '../model/useWithdrawForm';

// 탈퇴하기 전에 꼭 알아야 할 내용. (시안 문구)
const NOTICES = [
   '만든 사이트와 작성한 글이 삭제될 수 있어요.',
   '남은 이용 기간은 환불되지 않아요.',
   '탈퇴 후에는 계정과 데이터를 복구할 수 없어요.',
];

// 회원 탈퇴 폼. 유의사항을 보여 주고, 본인 확인과 개인정보 보관 동의를 받은 뒤 탈퇴한다.
// - 이메일로 가입한 회원은 비밀번호를 입력하고, 구글로 가입한 회원은 구글 계정으로 다시 확인한다.
// - 탈퇴 버튼을 누르면 한 번 더 확인하는 모달이 뜬다. 되돌릴 수 없는 동작이기 때문이다.
// - 요청 중에는 입력과 취소를 막는다.
export function WithdrawForm({ authProvider }: { authProvider: AuthProvider }) {
   const form = useWithdrawForm(authProvider);

   return (
      <form
         noValidate
         aria-busy={form.pending}
         onSubmit={(event) => {
            event.preventDefault();
            form.requestWithdraw();
         }}
         className="mt-8"
      >
         <section className="rounded-2xl border border-brand-line bg-brand-orange-light/60 p-6 sm:p-8">
            <h2 className="text-sm font-bold text-brand-brown">탈퇴 전 유의사항</h2>
            <ul className="mt-4 space-y-3">
               {NOTICES.map((notice) => (
                  <li key={notice} className="flex gap-2 text-sm text-brand-brown/80">
                     <span aria-hidden className="text-brand-orange">
                        ·
                     </span>
                     {notice}
                  </li>
               ))}
            </ul>
         </section>

         <div className="mt-8">
            {form.isGoogle ? (
               <div>
                  <p className="text-xs font-bold text-brand-brown">Google 계정 확인</p>
                  <p className="mt-1.5 text-xs text-black/50">
                     안전한 탈퇴를 위해 가입한 Google 계정으로 다시 확인해 주세요.
                  </p>
                  <div className="mt-3">
                     <GoogleSignInButton
                        label="Google 로그인 다시 확인"
                        onCredential={form.onCredential}
                        disabled={form.pending}
                     />
                  </div>
                  {form.googleError ? (
                     <FieldMessage tone="error">{form.googleError}</FieldMessage>
                  ) : (
                     form.credentialConfirmed && (
                        <FieldMessage tone="success">Google 계정이 확인되었어요</FieldMessage>
                     )
                  )}
               </div>
            ) : (
               <FormField label="비밀번호 확인" htmlFor="withdrawPassword" labelTone="brown">
                  <Input
                     id="withdrawPassword"
                     name="withdrawPassword"
                     type="password"
                     autoComplete="current-password"
                     tone="brown"
                     placeholder="현재 비밀번호를 입력해 주세요"
                     value={form.password}
                     readOnly={form.pending}
                     invalid={Boolean(form.passwordError)}
                     aria-describedby="withdrawPassword-message"
                     onChange={(event) => form.onPasswordChange(event.target.value)}
                  />
                  {form.passwordError && (
                     <FieldMessage id="withdrawPassword-message" tone="error">
                        {form.passwordError}
                     </FieldMessage>
                  )}
               </FormField>
            )}
         </div>

         <Checkbox
            checked={form.agreed}
            disabled={form.pending}
            onChange={(event) => form.onAgreedChange(event.target.checked)}
            className="mt-4"
         >
            개인정보를 1년간 보관하는 것에 동의합니다.
         </Checkbox>

         {form.formError && <FieldMessage tone="error">{form.formError}</FieldMessage>}

         <div className="mt-8 flex justify-end gap-2 border-t border-brand-line pt-6">
            <Button variant="outline" size="form" disabled={form.pending} onClick={form.cancel}>
               취소
            </Button>
            <Button type="submit" variant="danger" size="form" disabled={!form.canSubmit}>
               {form.pending ? '탈퇴 처리 중' : '회원 탈퇴'}
            </Button>
         </div>

         {form.confirming && (
            <ConfirmModal
               destructive
               title="정말 탈퇴할까요?"
               description={'탈퇴하면 계정과 데이터를 복구할 수 없어요.\n정말 탈퇴하시겠어요?'}
               confirmLabel="탈퇴하기"
               cancelLabel="취소"
               onConfirm={() => void form.submit()}
               onCancel={form.cancelConfirm}
            />
         )}
      </form>
   );
}
