'use client';

import { useSubscription } from '@/entities/plan';
import { useSession } from '@/entities/user/model/useSession';
import { CurrentPlanCard } from './CurrentPlanCard';
import { LoadError } from '@/shared/ui/LoadError';
import { PaymentHistory } from './PaymentHistory';
import { CardSkeleton } from './PaymentSkeletons';

// 플랜 카드와 결제 내역은 따로 불러와서, 한쪽이 실패해도 다른 쪽은 보인다.
function PaymentsContent() {
   const { status, subscription, message, retry } = useSubscription();

   return (
      <div className="mt-8 space-y-10">
         {status === 'loading' && <CardSkeleton />}
         {status === 'error' && <LoadError message={message} onRetry={retry} />}
         {status === 'ready' && <CurrentPlanCard subscription={subscription} />}
         {/* 구독 조회에 실패하면 FREE인지 알 수 없지만, 요금제로 가는 길은 막지 않는다. (확인 중에는 버튼이 나타났다 사라지지 않게 숨긴다.) */}
         <PaymentHistory
            showPricingLink={status === 'error' || subscription?.current.planName === 'FREE'}
         />
      </div>
   );
}

// 마이페이지 결제 내역 화면의 본문. 로그인 여부는 마이페이지 공용 틀(MypageLayout)이 지키므로 여기서는 사용자가 있을 때만 그린다.
// 계정별 key를 주어, 다른 탭에서 다른 계정으로 로그인하면 이전 계정의 정보가 남지 않고 새로 불러온다.
export function PaymentsView() {
   const { user } = useSession();
   if (!user) return null;

   return <PaymentsContent key={user.nickname} />;
}
