// 이 서비스의 공개 주소(예: https://example.com). 사이트맵·robots·공유 미리보기(OG)의 기준 주소로 쓴다.
// 배포 빌드가 NEXT_PUBLIC_SITE_URL로 넘겨 주며, 끝의 슬래시는 뗀다.
// 주소 모양이 아니거나 쿼리(?)·조각(#)이 붙어 있으면 없는 것으로 본다. (뒤에 /sitemap.xml 같은 경로를 이어 붙이므로, 붙으면 틀린 주소가 된다.)
// - 개발 중에는 비어 있으면 로컬 주소를 쓴다.
// - 배포에서 비어 있으면 틀린 주소(로컬)가 검색엔진에 나가지 않도록 빈 값으로 두고, 쓰는 쪽이 건너뛴다.
function readSiteUrl(): string {
   const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');
   if (!raw) return process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3030';
   if (raw.includes('?') || raw.includes('#')) return '';
   try {
      const { protocol } = new URL(raw);
      return protocol === 'http:' || protocol === 'https:' ? raw : '';
   } catch {
      return '';
   }
}

export const SITE_URL = readSiteUrl();
