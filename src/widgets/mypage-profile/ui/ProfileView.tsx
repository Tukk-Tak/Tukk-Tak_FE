'use client';

import { useSession } from '@/entities/user/model/useSession';
import { ProfileContent } from './ProfileContent';

// 마이페이지 회원 정보 조회 화면의 본문. 로그인 여부는 마이페이지 공용 틀(MypageLayout)이 지키므로 여기서는 사용자가 있을 때만 그린다.
// 계정별 key를 주어, 다른 탭에서 다른 계정으로 로그인하면 이전 계정의 회원 정보가 남지 않고 새로 불러온다.
// (닉네임은 가입할 때 중복이 막히는 값이라 계정을 구분하는 데 쓸 수 있다.)
export function ProfileView() {
   const { user } = useSession();
   if (!user) return null;

   return <ProfileContent key={user.nickname} />;
}
