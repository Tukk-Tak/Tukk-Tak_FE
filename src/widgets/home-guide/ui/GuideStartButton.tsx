'use client';

import { ArrowRight } from 'lucide-react';
import { useSession } from '@/entities/user/model/useSession';
import { CREATE_WITH_AI_PATH, LOGIN_PATH } from '@/shared/config/routes';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';

// 이용 방법 안내 아래의 "지금 시작하기". 로그인했으면 만들기 화면으로, 아니면 로그인 페이지로 보낸다.
// 위젯끼리는 서로 가져다 쓸 수 없어서 히어로의 버튼과 같은 규칙을 여기에 따로 둔다.
// 로그인 여부를 확인하는 동안에는 잘못된 곳으로 가지 않도록 누를 수 없게 둔다.
export function GuideStartButton() {
   const { status, user } = useSession();
   const content = (
      <>
         지금 시작하기
         <ArrowRight className="size-4" />
      </>
   );

   if (status === 'loading') {
      return (
         <Button size="lg" disabled>
            {content}
         </Button>
      );
   }

   return (
      <ButtonLink href={user ? CREATE_WITH_AI_PATH : LOGIN_PATH} size="lg">
         {content}
      </ButtonLink>
   );
}
