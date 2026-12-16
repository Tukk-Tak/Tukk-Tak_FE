'use client';

import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { isAdmin } from '@/entities/user/model/isAdmin';
import { useMemberOnly } from '@/entities/user/model/useMemberOnly';
import { useSession } from '@/entities/user/model/useSession';
import { useVerifiedAdmin } from '@/entities/user/model/useVerifiedAdmin';
import { NotFoundScreen } from '@/widgets/error-pages';
import { HOME_PATH } from '@/shared/config/routes';
import { BrandLoading } from '@/shared/ui/BrandLoading';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { ErrorScreen } from '@/shared/ui/ErrorScreen';

function AdminLoading() {
   return (
      <div className="flex h-dvh items-center justify-center">
         <BrandLoading label="불러오는 중이에요" />
      </div>
   );
}

// 관리자 페이지(/admin/...) 전체를 관리자만 볼 수 있게 막는다. 레이아웃이 화면 전체를 이 컴포넌트로 감싼다.
// - 처음부터 로그인하지 않은 사용자: 로그인 화면으로 보낸다. (useMemberOnly)
// - 보던 중에 로그인이 풀린 사용자(직접 로그아웃, 만료): 메인으로 보낸다. (useMemberOnly)
// - 로그인했지만 관리자가 아닌 회원: 관리자 페이지가 있다는 것도 알리지 않도록 404 화면을 보여 준다.
// - 관리자로 보이는 회원: 저장해 둔 정보만 믿지 않고 서버에 지금도 관리자인지 확인한 뒤에 연다. 확인하지 못하면(서버 오류, 네트워크 끊김)
//   관리자 화면 대신 다시 시도할 수 있는 안내를 보여 준다. (세션의 사용자 정보는 조회가 실패하면 저장해 둔 값으로 물러나므로, 그대로 믿으면
//   권한을 확인하지 못했는데도 관리자 화면과 관리자 API 요청이 시작된다.)
// 세션을 확인하는 동안과 이동하는 동안에는 로딩만 보여 주고 관리자 화면은 그리지 않는다. 그래서 관리자가 아닌 사람에게는
// 관리자 화면이 보이지 않고, 관리자 API 요청도 나가지 않는다.
// 로그인 여부가 브라우저에만 있어서 서버가 막을 수는 없다. 그래서 응답 상태는 200이고 화면만 404이다.
// (실제 데이터는 서버 API가 관리자인지 확인해서 지킨다.)
export function AdminGate({ children }: { children: ReactNode }) {
   const { allowed } = useMemberOnly();
   const { user } = useSession();
   // 저장해 둔 정보로 관리자일 때만 서버에 확인한다. 일반 회원은 확인 없이 바로 404이다.
   const { status, retry } = useVerifiedAdmin(
      allowed && user && isAdmin(user) ? user.nickname : null,
   );

   if (!allowed || !user) return <AdminLoading />;
   if (!isAdmin(user)) return <NotFoundScreen standalone />;
   if (status === 'checking') return <AdminLoading />;
   if (status === 'not-admin') return <NotFoundScreen standalone />;
   if (status === 'failed') {
      return (
         <ErrorScreen
            standalone
            code="500"
            icon={TriangleAlert}
            title="권한을 확인하지 못했어요"
            description={'일시적인 오류일 수 있어요.\n잠시 후 다시 시도해주세요.'}
            actions={
               <>
                  <Button size="form" onClick={retry}>
                     다시 시도
                  </Button>
                  <ButtonLink href={HOME_PATH} variant="outline" size="form">
                     홈으로 가기
                  </ButtonLink>
               </>
            }
         />
      );
   }

   return <>{children}</>;
}
