import { apiFetch } from '@/shared/lib/apiClient';

interface PostIdPageData {
   posts?: { id: number | string }[];
   totalPages?: number;
}

const PAGE_SIZE = 30; // 서버가 받는 최대 크기

// 사이트맵에 넣을 글 id 목록. 최신 글부터 최대 maxPages 쪽까지 가져온다.
// 로그인 없이 쓰는 서버 쪽 조회라 토큰을 붙이지 않는다. (GET /post는 비로그인도 볼 수 있다)
// 서버 응답을 1시간 동안 재사용해서, 사이트맵을 열 때마다 백엔드를 부르지 않는다.
export async function getPostIds(maxPages: number): Promise<string[]> {
   const ids: string[] = [];
   for (let page = 1; page <= maxPages; page += 1) {
      const data = await apiFetch<PostIdPageData | null>(
         `/post?sort=LATEST&page=${page}&size=${PAGE_SIZE}`,
         { auth: false, next: { revalidate: 3600 } },
      );
      const posts = Array.isArray(data?.posts) ? data.posts : [];
      ids.push(...posts.map((post) => String(post.id)));
      if (posts.length === 0 || page >= (data?.totalPages ?? 0)) break;
   }
   return ids;
}
