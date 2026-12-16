import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import {
   getPublicSite,
   getSiteShareImage,
   getSiteTitle,
   removeEmptyImages,
   themeToCssVars,
} from '@/entities/site';
import { SiteRenderer } from '@/widgets/site-renderer';
import defaultShareImage from '../../opengraph-image.png';

interface PublicSitePageProps {
   params: Promise<{ slug: string }>;
}

// 탭 제목과 화면이 함께 쓰므로 한 번의 요청 안에서는 한 번만 불러온다.
const loadSite = cache(getPublicSite);

export async function generateMetadata({ params }: PublicSitePageProps): Promise<Metadata> {
   const site = await loadSite((await params).slug);
   if (!site) return { title: '페이지를 찾을 수 없어요 | 뚝딱' };
   const title = getSiteTitle(site);
   const description = `${title} 소개 페이지`;
   // 공유 미리보기에는 사이트의 대표 사진을 쓴다. 사진이 없으면 서비스 기본 이미지를 쓴다.
   // (이 페이지가 openGraph를 직접 정하면 루트의 기본 이미지가 빠지므로, 기본 이미지도 여기서 넣어 준다.)
   const image = getSiteShareImage(site);
   const images = image
      ? [image]
      : [
           {
              url: defaultShareImage.src,
              width: defaultShareImage.width,
              height: defaultShareImage.height,
           },
        ];
   return {
      title,
      description,
      openGraph: { type: 'website', title, description, images },
   };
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
