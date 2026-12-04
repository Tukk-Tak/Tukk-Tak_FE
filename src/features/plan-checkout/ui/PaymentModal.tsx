'use client';

import { useId, type FormEvent } from 'react';
import type { PaidPlanName } from '@/shared/config/plans';
import { formatWon } from '@/shared/lib/formatWon';
import { Button } from '@/shared/ui/Button';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { Modal } from '@/shared/ui/Modal';
import { startsAfterToday } from '../model/period';
import { useCheckout } from '../model/useCheckout';
import { MonthsField } from './MonthsField';
import { PaymentMethodField } from './PaymentMethodField';
import { PaymentSummary } from './PaymentSummary';
import { TermsAgreement } from './TermsAgreement';

interface PaymentModalProps {
   tier: PaidPlanName;
   onClose: () => void;
   // 이용 중인 플랜의 연장인지. 문구와 요약 항목이 달라지고, 결제 흐름은 첫 결제와 같다.
   extension?: boolean;
}

// 플랜 결제 모달. 요금제 페이지의 첫 결제와 마이페이지의 연장에서 함께 쓰도록 만들었다.
// 열 때마다 새로 그려서 입력값이 처음 상태로 시작한다.
// 이용 시작일은 서버가 정한다. (남은 이용권이 있으면 그 뒤에 이어진다.)
export function PaymentModal({ tier, onClose, extension = false }: PaymentModalProps) {
   const titleId = useId();
   const checkout = useCheckout(tier);
   const { quote } = checkout.quote;
   const action = extension ? '연장하기' : '시작하기';

   // 결제를 준비하는 중에는 닫지 못하게 한다. (닫고 난 뒤에 결제창이 갑자기 열리는 것을 막는다.)
   const handleClose = () => {
      if (checkout.submitting) return;
      onClose();
   };

   const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!checkout.canSubmit) return;
      void checkout.submit();
   };

   return (
      <Modal titleId={titleId} onClose={handleClose} className="max-w-4xl">
         <form onSubmit={handleSubmit} noValidate className="grid md:grid-cols-[3fr_2fr]">
            <div className="space-y-6 p-6 pt-14 md:p-10">
               <div>
                  <h2 id={titleId} className="text-2xl font-bold text-black">
                     {`${tier} 플랜을 ${extension ? '연장' : '시작'}할까요?`}
                  </h2>
                  <p className="mt-2 text-sm text-black/50">몇 개월 이용할지 입력해주세요.</p>
               </div>

               <MonthsField
                  text={checkout.monthsText}
                  months={checkout.months}
                  disabled={checkout.submitting}
                  onTextChange={checkout.changeMonthsText}
                  onStep={checkout.stepMonths}
                  onBlur={checkout.normalizeMonths}
               />
               <PaymentMethodField
                  value={checkout.method}
                  disabled={checkout.submitting}
                  onChange={checkout.selectMethod}
               />
               <TermsAgreement
                  checked={checkout.agreed}
                  disabled={checkout.submitting}
                  onChange={checkout.changeAgreed}
                  extension={extension}
                  startsLater={quote !== null && startsAfterToday(quote.startDate)}
               />
            </div>

            {/* 가운데 세로선은 border 대신 가상 요소로 그려서, 위아래(inset-y)에 여백을 둔다. */}
            <div className="relative flex flex-col gap-6 border-t border-brand-line p-6 md:border-t-0 md:p-10 md:pt-14 md:before:absolute md:before:inset-y-10 md:before:left-0 md:before:w-px md:before:bg-brand-line">
               <PaymentSummary
                  quote={quote}
                  loading={checkout.quote.loading}
                  error={checkout.quote.error}
                  onRetry={checkout.quote.retry}
                  extension={extension}
               />

               <div className="mt-auto">
                  {checkout.submitting && (
                     <p
                        role="status"
                        className="mb-3 text-xs break-keep whitespace-pre-line text-black/50"
                     >
                        {'결제창을 열고 있어요.\n창을 닫지 말고 잠시만 기다려주세요'}
                     </p>
                  )}
                  {checkout.notice && (
                     // 결제 취소는 오류가 아니라 안내로 보여 준다. (오류는 FieldMessage가 바로 읽어 준다.)
                     <div role={checkout.notice.tone === 'hint' ? 'status' : undefined}>
                        <FieldMessage
                           tone={checkout.notice.tone}
                           className="mb-3 mt-0 break-keep whitespace-pre-line"
                        >
                           {checkout.notice.message}
                        </FieldMessage>
                     </div>
                  )}
                  <Button
                     type="submit"
                     size="form"
                     disabled={!checkout.canSubmit}
                     className="w-full"
                  >
                     {checkout.submitting
                        ? '결제 중'
                        : quote === null
                          ? `결제하고 ${action}`
                          : `${formatWon(quote.amount)} 결제하고 ${action}`}
                  </Button>
               </div>
            </div>
         </form>
      </Modal>
   );
}
