'use client';

import { ImageOff } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SiteDisplayWidthContext } from '@/entities/block';
import { themeToCssVars, type SiteContent } from '@/entities/site';
import { useInView } from '../model/useInView';
import { SiteRenderer } from './SiteRenderer';
import { ThumbnailBoundary } from './ThumbnailBoundary';

// 썸네일은 PC 화면 폭으로 그린 뒤 줄여서 보여 준다. (좁은 폭으로 그리면 모바일 배치가 된다.)
const RENDER_WIDTH = 1200;
// 카드(5:2)에는 사이트 윗부분(1200px 폭 기준 약 480px)만 보인다. 헤더와 블록 두 줄에 줄 사이 간격까지 더하면
// 그 높이를 넘으므로, 앞쪽 몇 줄만 그려서 보이지 않는 아래 블록과 그 사진을 받지 않는다.
const THUMBNAIL_ROWS = 3;

const FAILED = (
   <div className="flex size-full flex-col items-center justify-center gap-2 bg-field-readonly px-3 text-center text-black/40">
      <ImageOff aria-hidden className="size-5" />
      <p className="text-xs">미리보기를 불러오지 못했어요</p>
   </div>
);

// 저장된 사이트의 윗부분을 부모 크기에 맞춰 줄여 보여 준다. 화면에 보이는 것만 그린다.
// content가 null이거나 그리다가 오류가 나면 대체 화면을 보여 준다.
export function SiteThumbnail({ content }: { content: SiteContent | null }) {
   if (!content) return FAILED;

   return (
      <ThumbnailBoundary fallback={FAILED}>
         <ScaledSite content={content} />
      </ThumbnailBoundary>
   );
}

function ScaledSite({ content }: { content: SiteContent }) {
   const { ref, inView } = useInView<HTMLDivElement>();
   const [width, setWidth] = useState(0);
   const siteWidth = useMemo(() => ({ layout: RENDER_WIDTH, display: width }), [width]);
   const preview = useMemo(
      () => ({ ...content, rows: content.rows.slice(0, THUMBNAIL_ROWS) }),
      [content],
   );

   useEffect(() => {
      const element = ref.current;
      if (!element) return;
      const observer = new ResizeObserver(() => setWidth(element.clientWidth));
      observer.observe(element);
      return () => observer.disconnect();
   }, [ref]);

   return (
      // 썸네일은 그림일 뿐이라, 안의 링크와 버튼을 누르거나 Tab으로 이동하거나 읽어 주지 않게 막는다.
      <div
         ref={ref}
         aria-hidden
         inert
         style={themeToCssVars(content.theme)}
         className="relative size-full overflow-hidden bg-site-bg select-none"
      >
         {inView && width > 0 && (
            <div
               className="absolute top-0 left-0 origin-top-left"
               style={{ width: RENDER_WIDTH, transform: `scale(${width / RENDER_WIDTH})` }}
            >
               {/* 줄여서 보여 주므로 실제 보이는 폭을 알려 줘서, 블록 사진을 그 크기에 맞게 작게 받는다. */}
               <SiteDisplayWidthContext value={siteWidth}>
                  <SiteRenderer site={preview} />
               </SiteDisplayWidthContext>
            </div>
         )}
      </div>
   );
}
