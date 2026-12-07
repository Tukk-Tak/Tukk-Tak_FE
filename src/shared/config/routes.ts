// 여러 곳에서 같은 주소로 보내는 경로. 주소를 바꿀 때 한 곳만 고치도록 모아 둔다.

export const HOME_PATH = '/';

// 사이트 만들기 허브. 아무 카드도 선택되지 않은 채 열린다.
export const CREATE_PATH = '/create';

// 사이트 만들기 허브를 "AI로 초안 만들기" 카드가 선택된 채로 연다.
export const CREATE_WITH_AI_PATH = '/create?start=ai';

export const LOGIN_PATH = '/login';

export const SIGNUP_PATH = '/signup';

// 마이페이지 회원 정보 조회. 회원 정보 수정을 취소하거나 저장하면 이 주소로 돌아온다.
export const PROFILE_PATH = '/mypage/profile';

// 마이페이지 회원 정보 수정. 회원 정보 조회 화면의 "정보 수정" 버튼이 이 주소로 보낸다.
export const PROFILE_EDIT_PATH = '/mypage/profile/edit';

// 비밀번호 재설정. 로그인 화면의 "비밀번호를 잊으셨나요?"가 이 주소로 보낸다.
export const FIND_PASSWORD_PATH = '/find-password';

// 배포한 사이트의 공개 주소. 서버가 배포 응답에 담는 주소와 같은 형식이다.
export function getPublicSitePath(slug: string) {
   return `/s/${slug}`;
}

// 저장된 사이트를 에디터에서 연다.
export function getEditorPath(siteId: number) {
   return `/editor/${siteId}`;
}

// 선택한 템플릿으로 에디터를 연다.
// 아직 저장하지 않은 새 사이트는 /editor/temp 에서 편집하고, 처음 저장하면 /editor/{siteId}로 바뀐다.
export function getEditorPathWithTemplate(templateId: string) {
   return `/editor/temp?template=${encodeURIComponent(templateId)}`;
}

// 관리자 페이지. 관리자 헤더의 로고와 프로필 메뉴의 "관리자 페이지"가 대시보드로 보낸다.
export const ADMIN_PATH = '/admin';
export const ADMIN_MEMBERS_PATH = '/admin/members';
export const ADMIN_BUSINESS_PATH = '/admin/business-verification';
export const ADMIN_PAYMENTS_PATH = '/admin/payments';
export const ADMIN_DEPLOY_SITES_PATH = '/admin/deploy-sites';
export const ADMIN_DEPLOY_ERRORS_PATH = '/admin/deploy-errors';

// 내 사이트 목록. AI 초안이 만들어지는 동안 "다른 작업 하러 가기"가 이 주소로 보낸다.
export const MY_SITES_PATH = '/mypage/sites';

// AI 초안 확인 화면. 만드는 중, 완성, 실패를 모두 이 주소에서 보여 준다.
export function getAiDraftPath(draftId: number) {
   return `/editor/ai/${draftId}`;
}
