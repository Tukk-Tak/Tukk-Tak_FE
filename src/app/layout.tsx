import './globals.css';
import type { Metadata } from 'next';
import {
   Do_Hyeon,
   Gaegu,
   Gowun_Dodum,
   Jua,
   Noto_Sans_KR,
   Noto_Serif_KR,
   Outfit,
} from 'next/font/google';
import { SessionExpiredNotice } from '@/entities/user/ui/SessionExpiredNotice';
import { SITE_URL } from '@/shared/config/siteUrl';
import { ToastProvider } from '@/shared/ui/ToastProvider';

// 한글 글리프는 unicode-range 단위로 필요한 조각만 내려받는다.
const notoSansKr = Noto_Sans_KR({
   subsets: ['latin'],
   variable: '--font-noto-sans-kr',
   display: 'swap',
});

const outfit = Outfit({
   subsets: ['latin'],
   variable: '--font-outfit-src',
   display: 'swap',
});

// 사용자 사이트에서 고를 수 있는 글꼴. 쓰는 사이트에서만 필요한 조각을 내려받도록 미리 불러오기(preload)는 끈다.
// 변수 이름은 entities/site/model/fonts.ts 의 SITE_FONTS 와 맞춰야 한다.
const notoSerifKr = Noto_Serif_KR({
   subsets: ['latin'],
   variable: '--font-noto-serif-kr',
   display: 'swap',
   preload: false,
});
const gowunDodum = Gowun_Dodum({
   subsets: ['latin'],
   weight: '400',
   variable: '--font-gowun-dodum',
   display: 'swap',
   preload: false,
});
const gaegu = Gaegu({
   subsets: ['latin'],
   weight: ['400', '700'],
   variable: '--font-gaegu',
   display: 'swap',
   preload: false,
});
const jua = Jua({
   subsets: ['latin'],
   weight: '400',
   variable: '--font-jua',
   display: 'swap',
   preload: false,
});
const doHyeon = Do_Hyeon({
   subsets: ['latin'],
   weight: '400',
   variable: '--font-do-hyeon',
   display: 'swap',
   preload: false,
});

const FONT_VARIABLES = [notoSansKr, outfit, notoSerifKr, gowunDodum, gaegu, jua, doHyeon]
   .map((font) => font.variable)
   .join(' ');

const SERVICE_DESCRIPTION =
   '코드 없이, AI의 도움과 몇 번의 클릭만으로 사장님이 우리 가게만의 분위기를 담은 소개 페이지를 직접 만들고 배포할 수 있게 하는 서비스';

export const metadata: Metadata = {
   // 상대 주소(공유 이미지 등)를 완전한 주소로 바꾸는 기준. 공개 주소를 모르면(배포 설정 누락) 쓰지 않는다.
   metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
   title: '뚝딱',
   description: SERVICE_DESCRIPTION,
   // 링크를 공유할 때의 미리보기. 이미지는 이 폴더의 opengraph-image.png가 자동으로 붙는다.
   // 제목과 설명은 일부러 여기서 정하지 않는다. 하위 페이지가 이 객체를 그대로 물려받아서, 여기에 정하면
   // 모든 페이지의 공유 제목이 '뚝딱'으로 굳는다. 없으면 각 페이지의 title·description이 대신 쓰인다.
   openGraph: { type: 'website', siteName: '뚝딱', locale: 'ko_KR' },
   twitter: { card: 'summary_large_image' },
};

export default function RootLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return (
      <html lang="ko" className={FONT_VARIABLES}>
         <body>
            <ToastProvider>
               {children}
               <SessionExpiredNotice />
            </ToastProvider>
         </body>
      </html>
   );
}
