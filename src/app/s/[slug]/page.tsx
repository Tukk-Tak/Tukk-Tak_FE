import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getPublicSite, getSiteTitle, removeEmptyImages, themeToCssVars } from '@/entities/site';
import { SiteRenderer } from '@/widgets/site-renderer';

interface PublicSitePageProps {
   params: Promise<{ slug: string }>;
}

// 탭 제목과 화면이 함께 쓰므로 한 번의 요청 안에서는 한 번만 불러온다.
const loadSite = cache(getPublicSite);

export async function generateMetadata({ params }: PublicSitePageProps): Promise<Metadata> {
   const site = await loadSite((await params).slug);
   if (!site) return { title: '페이지를 찾을 수 없어요 | 뚝딱' };
   const title = getSiteTitle(site);
   return { title, description: `${title} 소개 페이지` };
}

// 배포한 가게 사이트. 서비스 헤더 없이 사이트만 보여 준다.
// 폭은 에디터의 PC 화면(1440px)까지이고, 남는 바깥은 사이트 배경색으로 채운다.
export default async function PublicSitePage({ params }: PublicSitePageProps) {
   const site = await loadSite((await params).slug);
   if (!site) notFound();

   return (
      <main style={themeToCssVars(site.theme)} className="min-h-dvh bg-site-bg">
         <div className="mx-auto max-w-360">
            <SiteRenderer site={removeEmptyImages(site)} />
         </div>
      </main>
   );
}
