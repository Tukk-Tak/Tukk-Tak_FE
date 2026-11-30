'use client';

import { Button } from '@/shared/ui/Button';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { PasswordRules } from '@/shared/ui/PasswordRules';
import { usePasswordChange } from '../model/usePasswordChange';

// 회원 정보 화면의 비밀번호 행 아래에 펼쳐지는 비밀번호 변경 폼. 현재·새·새 비밀번호 확인과 규칙, 취소·변경하기가 있다.
// 접으면(취소) 이 컴포넌트가 사라지면서 입력도 함께 지워진다. 성공하면 로그아웃되고 로그인 화면으로 이동한다.
// 요청 중에는 입력을 읽기 전용으로 막고(포커스를 잃지 않게 disabled는 쓰지 않는다) 취소도 못 하게 한다.
// - 요청을 보낸 뒤 입력을 고치면, 늦게 도착한 응답의 오류가 고친 입력에 붙는다.
// - 취소로 이 컴포넌트가 사라지면 중복 제출 방지 잠금도 같이 사라져서, 다시 열어 요청을 한 번 더 보낼 수 있고 먼저 보낸 요청의 성공 처리(로그아웃)도 남는다.
export function PasswordChangePanel({ onCancel }: { onCancel: () => void }) {
   const form = usePasswordChange();

   return (
      <form
         noValidate
         aria-busy={form.pending}
         onSubmit={(event) => {
            event.preventDefault();
            void form.submit();
         }}
         className="max-w-2xl space-y-6"
      >
         <div>
            <FormField label="현재 비밀번호" htmlFor="current-password">
               <PasswordInput
                  id="current-password"
                  name="currentPassword"
                  autoComplete="current-password"
                  autoFocus
                  placeholder="현재 비밀번호를 입력해 주세요"
                  value={form.current}
                  readOnly={form.pending}
                  invalid={Boolean(form.currentError)}
                  aria-describedby="current-password-message"
                  onChange={(event) => form.onCurrentChange(event.target.value)}
               />
            </FormField>
            {form.currentError && (
               <FieldMessage id="current-password-message" tone="error">
                  {form.currentError}
               </FieldMessage>
            )}
         </div>

         <div>
            <FormField label="새 비밀번호" htmlFor="new-password">
               <PasswordInput
                  id="new-password"
                  name="newPassword"
                  autoComplete="new-password"
                  placeholder="새 비밀번호를 입력해 주세요"
                  value={form.next}
                  readOnly={form.pending}
                  invalid={form.showRuleFailures || Boolean(form.nextError)}
                  aria-describedby="new-password-message new-password-rules"
                  onChange={(event) => form.onNextChange(event.target.value)}
                  onBlur={form.onNextBlur}
               />
            </FormField>
            {form.nextError && (
               <FieldMessage id="new-password-message" tone="error">
                  {form.nextError}
               </FieldMessage>
            )}
            <PasswordRules
               listId="new-password-rules"
               results={form.rules}
               showFailures={form.showRuleFailures}
            />
         </div>

         <div>
            <FormField label="새 비밀번호 확인" htmlFor="new-password-confirm">
               <PasswordInput
                  id="new-password-confirm"
                  name="newPasswordConfirm"
                  autoComplete="new-password"
                  placeholder="새 비밀번호를 한 번 더 입력해 주세요"
                  value={form.confirm}
                  readOnly={form.pending}
                  invalid={Boolean(form.confirmError)}
                  aria-describedby="new-password-confirm-message"
                  onChange={(event) => form.onConfirmChange(event.target.value)}
                  onBlur={form.onConfirmBlur}
               />
            </FormField>
            {form.confirmError && (
               <FieldMessage id="new-password-confirm-message" tone="error">
                  {form.confirmError}
               </FieldMessage>
            )}
         </div>

         {form.formError && <FieldMessage tone="error">{form.formError}</FieldMessage>}

         <div className="flex justify-end gap-2">
            <Button variant="outline" size="field" disabled={form.pending} onClick={onCancel}>
               취소
            </Button>
            <Button type="submit" size="field" disabled={!form.canSubmit}>
               {form.pending ? '변경 중' : '변경하기'}
            </Button>
         </div>
      </form>
   );
}
