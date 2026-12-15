import { apiFetch } from '@/shared/lib/apiClient';

interface PublicSiteListData {
   content?: { slug?: unknown; lastModified?: unknown }[];
   totalPages?: number;
}

export interface PublicSiteEntry {
   slug: string;
   lastModified?: Date;
}

const PAGE_SIZE = 1000; // 서버가 받는 크기는 1~5000이다.

// 서버가 시간대 없이 내려 주는 시각(예: 2026-12-15T08:08:00)은 한국 시간이다. 시간대가 있으면 그대로 쓴다.
function toDate(value: unknown): Date | undefined {
   if (typeof value !== 'string') return undefined;
   const date = new Date(/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}+09:00`);
   return Number.isNaN(date.getTime()) ? undefined : date;
}

// 사이트맵에 넣을 배포 사이트 목록 GET /deployments/public/sitemap?page=&size= (page는 0부터)
// 로그인 없이 쓰는 서버 쪽 조회라 토큰을 붙이지 않고, 응답을 1시간 동안 재사용해서 사이트맵을 열 때마다 백엔드를 부르지 않는다.
// 사이트맵이 너무 커지지 않게 최대 maxPages 쪽까지만 가져온다.
export async function getPublicSiteSlugs(maxPages: number): Promise<PublicSiteEntry[]> {
   const entries: PublicSiteEntry[] = [];
   for (let page = 0; page < maxPages; page += 1) {
      const data = await apiFetch<PublicSiteListData | null>(
         `/deployments/public/sitemap?page=${page}&size=${PAGE_SIZE}`,
         { auth: false, next: { revalidate: 3600 } },
      );
      const content = Array.isArray(data?.content) ? data.content : [];
      for (const item of content) {
         if (typeof item.slug === 'string' && item.slug) {
            entries.push({ slug: item.slug, lastModified: toDate(item.lastModified) });
         }
      }
      if (content.length === 0 || page + 1 >= (data?.totalPages ?? 0)) break;
   }
   return entries;
}
