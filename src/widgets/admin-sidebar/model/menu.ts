import {
   ADMIN_BUSINESS_PATH,
   ADMIN_DEPLOY_ERRORS_PATH,
   ADMIN_DEPLOY_SITES_PATH,
   ADMIN_MEMBERS_PATH,
   ADMIN_PATH,
   ADMIN_PAYMENTS_PATH,
} from '@/shared/config/routes';

export interface AdminMenuItem {
   label: string;
   href: string;
}

// 사이드바 메뉴 묶음. title 이 있으면 그 묶음 위에 구분 제목이 붙는다. (제목은 누를 수 없고 메뉴를 나누는 용도이다.)
export interface AdminMenuGroup {
   title?: string;
   items: AdminMenuItem[];
}

export const ADMIN_MENU: AdminMenuGroup[] = [
   {
      items: [
         { label: '대시보드', href: ADMIN_PATH },
         { label: '회원 관리', href: ADMIN_MEMBERS_PATH },
         { label: '사업자 인증', href: ADMIN_BUSINESS_PATH },
         { label: '결제 관리', href: ADMIN_PAYMENTS_PATH },
      ],
   },
   {
      title: '배포 사이트 관리',
      items: [
         { label: '배포 사이트', href: ADMIN_DEPLOY_SITES_PATH },
         { label: '배포 오류', href: ADMIN_DEPLOY_ERRORS_PATH },
      ],
   },
];
