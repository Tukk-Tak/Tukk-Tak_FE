'use client';

import { useSession } from '@/entities/user/model/useSession';
import { WithdrawForm } from '@/features/account-withdraw';

// 마이페이지 회원 탈퇴 화면의 본문. 로그인 여부는 마이페이지 공용 틀(MypageLayout)이 지키므로 여기서는 사용자가 있을 때만 그린다.
// 가입한 방식(이메일/구글)에 따라 본인 확인 방법이 달라서 세션의 authProvider를 넘긴다.
// 계정별 key를 주어, 다른 탭에서 다른 계정으로 로그인하면 이전 계정의 입력(비밀번호, 구글 확인)이 남지 않고 새로 시작한다.
export function WithdrawView() {
   const { user } = useSession();
   if (!user) return null;

   return <WithdrawForm key={user.nickname} authProvider={user.authProvider} />;
}
