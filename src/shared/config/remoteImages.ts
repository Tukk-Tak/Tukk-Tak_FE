// 사용자가 올린 사진이 저장되는 곳 (백엔드 확인, 2026-12-11)
// - 사이트 사진: /site/{memberId}/{uuid}.확장자, 게시글 사진: /community/{uuid}.확장자
// - 로그인·서명 없이 누구나 볼 수 있는 공개 주소이고, 새로 올리면 항상 새 파일 이름이 생겨 같은 주소를 덮어쓰지 않는다.
// next.config.ts의 images.remotePatterns와 RemoteImage가 함께 쓴다. 도메인이 바뀌면 여기만 고친다.
export const IMAGE_CDN_HOST = 'd2hgd0fvvrj50a.cloudfront.net';
export const IMAGE_CDN_PATHS = ['/site/', '/community/'] as const;

// next/image로 줄여 받을 수 있는 주소인지. (올리기 전 내 컴퓨터 파일(blob)이나 다른 곳의 주소는 아니다.)
export function isOptimizableImage(url: string): boolean {
   try {
      const { protocol, hostname, pathname } = new URL(url);
      return (
         protocol === 'https:' &&
         hostname === IMAGE_CDN_HOST &&
         IMAGE_CDN_PATHS.some((path) => pathname.startsWith(path))
      );
   } catch {
      return false;
   }
}
