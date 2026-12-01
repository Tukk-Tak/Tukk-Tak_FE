// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
import { PROFILE_EDIT_PATH } from '@/shared/config/routes';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { MypagePageHeader } from '@/widgets/mypage-layout';
import { ProfileView } from '@/widgets/mypage-profile';

export const metadata: Metadata = {
   title: '회원 정보 | 뚝딱',
};

// 회원 정보 조회 화면. 수정 화면(PROFILE_EDIT_PATH)은 다음 작업에서 만든다.
export default function MypageProfilePage() {
   return (
      <>
         <MypagePageHeader
            eyebrow="MY ACCOUNT"
            title="회원 정보"
            description="가입할 때 등록한 정보를 확인하고 수정할 수 있어요."
            action={
               <ButtonLink href={PROFILE_EDIT_PATH} variant="outline">
                  정보 수정
               </ButtonLink>
            }
         />
         <ProfileView />
      </>
   );
}
