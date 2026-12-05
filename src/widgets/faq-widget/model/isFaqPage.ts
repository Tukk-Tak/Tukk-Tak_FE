// 도우미를 띄우는 화면. 둘러보거나 조회하는 화면만 적는다.
// 여기 없는 화면(로그인·가입, 글쓰기·수정 같은 작업 화면, 결제 결과 등)에는 뜨지 않으므로, 새 화면은 필요할 때 추가한다.
const FAQ_PAGES = new Set([
   '/',
   '/pricing',
   '/community',
   '/create',
   '/mypage/profile',
   '/mypage/sites',
   '/mypage/bookmarks',
   '/mypage/payments',
   '/mypage/business',
]);

// 커뮤니티 글 상세 (/community/{postId}). 글쓰기(/community/write)는 제외한다.
const POST_DETAIL = /^\/community\/(?!write$)[^/]+$/;

export function isFaqPage(pathname: string): boolean {
   return FAQ_PAGES.has(pathname) || POST_DETAIL.test(pathname);
}
