// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
import { MypagePageHeader } from '@/widgets/mypage-layout';
import { BusinessStatusBadge, BusinessView } from '@/widgets/mypage-business';

export const metadata: Metadata = {
   title: '사업자 인증 | 뚝딱',
};

// 사업자 인증 화면. 시안에는 영문 소제목이 없고, 오른쪽에 인증 상태 배지(미인증/인증 완료)가 있다.
export default function MypageBusinessPage() {
   return (
      <>
         <MypagePageHeader
            title="사업자 인증"
            description="사업자 인증을 마쳐야 사이트를 배포할 수 있어요."
            action={<BusinessStatusBadge />}
         />
         <BusinessView />
      </>
   );
}
