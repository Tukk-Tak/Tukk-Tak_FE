import type { MetadataRoute } from 'next';
// 서버에서만 쓰는 함수라서 훅(클라이언트 전용)이 같이 딸려 오지 않게 파일을 직접 가져온다.
import { getPostIds } from '@/entities/post/api/getPostIds';
import { getPublicSiteSlugs } from '@/entities/site/api/getPublicSiteSlugs';
import { getPublicSitePath } from '@/shared/config/routes';
import { SITE_URL } from '@/shared/config/siteUrl';

// 검색엔진에 알릴 공개 페이지. 로그인·가입·결제·마이페이지는 robots에서 막으므로 넣지 않는다.
const STATIC_PATHS = ['/', '/community', '/pricing'];

// 커뮤니티 글을 사이트맵에 넣을지.
// 글 상세는 아직 내용을 브라우저에서 불러오고 제목도 모두 같아서, 검색엔진에는 거의 같은 빈 페이지로 보인다.
// 글 상세가 서버에서 제목·내용을 그리게 바뀌면 true로 켠다. (코드는 미리 만들어 두었다)
const INCLUDE_POSTS = false;
// 글 id를 가져올 최대 쪽 수(한 쪽 30개). 사이트맵이 너무 커지지 않게 한다.
const POST_MAX_PAGES = 20;
// 배포 사이트를 가져올 최대 쪽 수(한 쪽 1000개). 사이트맵 한 파일의 한도(5만 개)를 넘지 않게 한다.
const SITE_MAX_PAGES = 10;

// 1시간마다 다시 만든다. 배포 때 한 번만 만들면 그 뒤에 올라온 글과 새로 배포한 사이트가 빠진다.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
   // 공개 주소를 모르면(배포 설정 누락) 틀린 주소를 알리지 않도록 비워 둔다.
   if (!SITE_URL) return [];

   const pages: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
      url: `${SITE_URL}${path === '/' ? '' : path}`,
   }));

   // 목록을 못 가져와도(빌드 중 백엔드 연결 불가 등) 사이트맵 전체가 실패하지 않게, 하나가 실패하면 그것만 빼고 돌려준다.
   const [sites, posts] = await Promise.all([
      getPublicSiteSlugs(SITE_MAX_PAGES).then(
         (entries): MetadataRoute.Sitemap =>
            entries.map(({ slug, lastModified }) => ({
               url: `${SITE_URL}${getPublicSitePath(slug)}`,
               lastModified,
            })),
         (): MetadataRoute.Sitemap => [],
      ),
      INCLUDE_POSTS
         ? getPostIds(POST_MAX_PAGES).then(
              (ids): MetadataRoute.Sitemap =>
                 ids.map((id) => ({ url: `${SITE_URL}/community/${encodeURIComponent(id)}` })),
              (): MetadataRoute.Sitemap => [],
           )
         : Promise.resolve<MetadataRoute.Sitemap>([]),
   ]);

   return [...pages, ...sites, ...posts];
}
