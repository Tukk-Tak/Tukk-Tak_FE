// ⚠️ 이 파일에는 상태 관리나 API 호출 로직을 직접 작성하지 않습니다. 조립만 합니다.
import type { Metadata } from 'next';
import { CREATE_PATH } from '@/shared/config/routes';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { MypagePageHeader } from '@/widgets/mypage-layout';
import { SiteQuota } from '@/widgets/mypage-sites';
import { MySitesScreen } from './MySitesScreen';

export const metadata: Metadata = {
   title: '내 사이트 | 뚝딱',
};

export default function MypageSitesPage() {
   return (
      <>
         <MypagePageHeader
            eyebrow="MY SITES"
            title="내 사이트"
            meta={<SiteQuota />}
            action={
               <ButtonLink href={CREATE_PATH} size="form">
                  새 사이트 만들기
               </ButtonLink>
            }
         />
         <MySitesScreen />
      </>
   );
}
