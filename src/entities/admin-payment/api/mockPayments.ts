import { PLAN_MONTHLY_PRICE, type PaidPlanName } from '@/shared/config/plans';
import { addDays, toIsoDate, type YmdDate } from '@/shared/lib/date';
import type { AdminPayment, AdminPaymentPage, AdminPaymentSummary } from '../types';

// 오늘에서 며칠 전, 시각, 닉네임, 플랜, 결제한 개월 수, 결제 수단, 상태
type Seed = [
   number,
   string,
   string,
   PaidPlanName,
   number,
   AdminPayment['method'],
   AdminPayment['status']?,
];

// 최신 결제부터 적는다.
const SEEDS: Seed[] = [
   [0, '14:20', '맛있는분식', 'BASIC', 1, 'TOSS'],
   [0, '11:08', '카페오롯', 'PREMIUM', 1, 'KAKAOPAY'],
   [1, '16:44', '봄날꽃집', 'BASIC', 1, 'TOSS'],
   [1, '09:31', '오늘네일', 'PREMIUM', 1, 'TOSS', 'FAILED'],
   [2, '18:12', '한끼식당', 'BASIC', 3, 'KAKAOPAY'],
   [2, '13:25', '소담공방', 'BASIC', 1, 'TOSS'],
   [3, '10:06', '모퉁이책방', 'BASIC', 1, 'TOSS', 'FAILED'],
   [5, '20:47', '진미손만두', 'PREMIUM', 6, 'TOSS'],
   [8, '08:52', '청담한정식', 'PREMIUM', 1, 'KAKAOPAY'],
   [11, '15:03', '어머니손맛', 'BASIC', 1, 'TOSS'],
   [14, '12:30', '옛날부대찌개', 'BASIC', 12, 'KAKAOPAY'],
   [17, '17:19', '동네빵집', 'BASIC', 1, 'TOSS', 'FAILED'],
   [21, '09:44', '맛있는분식', 'BASIC', 1, 'TOSS'],
   [26, '19:05', '카페오롯', 'PREMIUM', 3, 'KAKAOPAY'],
   [30, '11:51', '봄날꽃집', 'BASIC', 1, 'TOSS'],
   [34, '14:37', '오늘네일', 'PREMIUM', 1, 'KAKAOPAY'],
   [39, '10:22', '한끼식당', 'BASIC', 1, 'TOSS'],
   [45, '16:08', '진미손만두', 'BASIC', 1, 'TOSS'],
   [52, '13:56', '청담한정식', 'PREMIUM', 1, 'TOSS'],
   [58, '09:13', '어머니손맛', 'BASIC', 1, 'KAKAOPAY'],
   [66, '18:40', '맛있는분식', 'BASIC', 1, 'TOSS'],
   [73, '12:02', '카페오롯', 'BASIC', 1, 'KAKAOPAY'],
   [81, '15:29', '진미손만두', 'BASIC', 1, 'TOSS'],
];

// 날짜는 오늘을 기준으로 만들어서, 언제 열어도 이번 달 결제가 보인다.
function buildPayments(today: YmdDate, mock?: string): AdminPayment[] {
   if (mock === 'empty') return [];
   return SEEDS.map(
      ([daysAgo, time, memberNickname, plan, months, method, status = 'COMPLETED'], index) => ({
         id: SEEDS.length - index,
         paidAt: `${toIsoDate(addDays(today, -daysAgo))}T${time}`,
         memberNickname,
         plan,
         amount: PLAN_MONTHLY_PRICE[plan] * months,
         method,
         status,
      }),
   );
}

// TODO: 관리자 결제 API가 정해지면 apiFetch 호출로 바꾼다. 지금은 UI 확인용 mock이다.
// mock 규칙: ?mock=empty 는 결제 내역이 하나도 없는 상태이다.
// 최신 결제부터 돌려준다.
export function getAdminPayments({
   page,
   size,
   today,
   mock,
}: {
   page: number; // 1부터
   size: number;
   today: YmdDate;
   mock?: string;
}): AdminPaymentPage {
   const payments = buildPayments(today, mock);
   return {
      items: payments.slice((page - 1) * size, page * size),
      totalCount: payments.length,
   };
}

// 매출은 서버가 계산해서 줄 값이다. mock에서는 결제 완료 금액을 더한다.
export function getAdminPaymentSummary(today: YmdDate, mock?: string): AdminPaymentSummary {
   const completed = buildPayments(today, mock).filter(({ status }) => status === 'COMPLETED');
   const month = toIsoDate(today).slice(0, 7);
   const sum = (payments: AdminPayment[]) =>
      payments.reduce((total, { amount }) => total + amount, 0);

   return {
      totalRevenue: sum(completed),
      monthRevenue: sum(completed.filter(({ paidAt }) => paidAt.startsWith(month))),
      month,
   };
}
