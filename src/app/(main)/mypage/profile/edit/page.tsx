// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
import { MypagePageHeader } from '@/widgets/mypage-layout';
import { ProfileEditView } from '@/widgets/mypage-profile';

export const metadata: Metadata = {
   title: '회원 정보 수정 | 뚝딱',
};

// 회원 정보 수정 화면. 시안에는 영문 소제목이 없다.
export default function MypageProfileEditPage() {
   return (
      <>
         <MypagePageHeader title="회원 정보 수정" description="이름과 이메일은 바꿀 수 없어요." />
         <ProfileEditView />
      </>
   );
}
