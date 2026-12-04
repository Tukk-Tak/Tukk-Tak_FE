import { addDays, formatDotDate, parseIsoDate } from '@/shared/lib/date';
import { formatWon } from '@/shared/lib/formatWon';
import { Button } from '@/shared/ui/Button';
import { FieldMessage } from '@/shared/ui/FieldMessage';
import { startsAfterToday } from '../model/period';
import type { PaymentQuote } from '../types';

interface PaymentSummaryProps {
   // 서버가 계산한 결과. 아직 없거나 개월 수가 유효하지 않으면 null이고, 이때는 날짜와 금액을 보여 주지 않는다.
   quote: PaymentQuote | null;
   loading: boolean;
   error: string | null;
   onRetry: () => void;
   // 연장이면 이용 기간 대신 현재 종료일과 연장 후 종료일을 보여 준다.
   extension?: boolean;
}

function formatDate(value: string): string {
   const date = parseIsoDate(value);
   return date ? formatDotDate(date) : '-';
}

// 새 이용권이 시작하는 날의 전날이 지금까지 확보한 이용 기간의 마지막 날이다.
// 대기 중인 이용권이 있어도 서버가 그 뒤를 시작일로 주므로, 구독 조회의 현재 이용권 종료일보다 정확하다.
function formatPreviousEnd(startDate: string): string {
   const start = parseIsoDate(startDate);
   return start ? formatDotDate(addDays(start, -1)) : '-';
}

function Row({ label, value }: { label: string; value: string }) {
   return (
      <div className="flex items-center justify-between">
         <dt className="text-black/60">{label}</dt>
         <dd className="font-bold text-brand-brown">{value}</dd>
      </div>
   );
}

// 이용 기간과 결제 금액 요약. 금액과 날짜는 서버가 계산한 값만 보여 준다.
export function PaymentSummary({
   quote,
   loading,
   error,
   onRetry,
   extension = false,
}: PaymentSummaryProps) {
   // 연장은 항상 뒤에 이어지므로 따로 알리지 않는다.
   const startsLater = !extension && quote !== null && startsAfterToday(quote.startDate);

   return (
      <div>
         <dl
            aria-busy={loading}
            className="space-y-3 rounded-xl bg-brand-orange-light/60 px-6 py-6 text-sm"
         >
            <Row
               label={extension ? '현재 종료일' : '이용 시작일'}
               value={
                  !quote
                     ? '-'
                     : extension
                       ? formatPreviousEnd(quote.startDate)
                       : formatDate(quote.startDate)
               }
            />
            <Row
               label={extension ? '연장 후 종료일' : '종료일'}
               value={quote ? formatDate(quote.endDate) : '-'}
            />
            <div className="flex items-center justify-between">
               <dt className="text-black/60">
                  {quote ? `${formatWon(quote.monthlyPrice)} × ${quote.months}개월` : '-'}
               </dt>
            </div>
            <div className="flex items-center justify-between border-t border-brand-line pt-4">
               <dt className="font-bold text-brand-brown">결제 금액</dt>
               <dd className="font-bold text-brand-brown">
                  {quote ? formatWon(quote.amount) : '-'}
               </dd>
            </div>
         </dl>

         <div role="status">
            {loading && <p className="mt-3 text-xs text-black/50">금액을 확인하고 있어요</p>}
            {startsLater && (
               <p className="mt-3 text-xs break-keep text-black/50">
                  현재 이용권이 끝난 뒤 시작해요
               </p>
            )}
         </div>

         {error && (
            <div className="mt-3">
               <FieldMessage tone="error" className="mt-0 break-keep whitespace-pre-line">
                  {error}
               </FieldMessage>
               <Button variant="outline" onClick={onRetry} className="mt-2">
                  다시 시도
               </Button>
            </div>
         )}
      </div>
   );
}
