'use client';

import { createRoot } from 'react-dom/client';
import { SiteDisplayWidthContext } from '@/entities/block';
import type { SiteContent } from '@/entities/site';
import { SiteRenderer } from '../ui/SiteRenderer';

// 공유 이미지에 흔히 쓰는 1.91:1 비율. (카카오톡·커뮤니티 카드에서 잘리지 않는다)
const WIDTH = 1200;
const HEIGHT = 630;
// 보이지 않는 아래 블록과 그 사진을 받지 않도록 앞쪽 줄만 그린다. (SiteThumbnail과 같은 이유)
const CAPTURE_ROWS = 3;
// 사진이 끝내 오지 않아도 캡처가 끝없이 기다리지 않게 한다.
const IMAGE_WAIT_MS = 6000;
// 폰트·사진·라이브러리 받기·그리기까지 포함한 캡처 전체의 제한. 넘으면 사진 없이(null) 끝낸다.
const CAPTURE_TIMEOUT_MS = 10000;
const SIZE = { layout: WIDTH, display: WIDTH };

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

function waitForImage(img: HTMLImageElement): Promise<void> {
   if (img.complete && img.naturalWidth > 0) return Promise.resolve();
   return new Promise((resolve) => {
      img.addEventListener('load', () => resolve(), { once: true });
      img.addEventListener('error', () => resolve(), { once: true });
   });
}

// 저장된 사이트의 첫 화면(윗부분)을 1200×630 JPEG 사진으로 만든다. 만들지 못하면 null이다.
// 화면 밖에 사이트를 그려서 찍는다. 사진은 next/image로 같은 주소에서 받으므로 CORS 없이 찍힌다.
// 캡처가 실패하거나 시간이 걸려도 배포나 글쓰기를 막지 않도록 오류는 던지지 않고 null로 돌려준다.
export async function captureSite(content: SiteContent): Promise<File | null> {
   if (typeof document === 'undefined') return null;

   // 바깥 상자는 보이지 않게(opacity 0) 하고, 찍는 대상(target)에는 투명도를 주지 않는다. (찍을 때 같이 복사된다)
   // 화면 밖(left: -9999px)에 두면 지연 로딩 사진이 받아지지 않아서, 화면 안쪽 구석에 겹쳐 둔다.
   const host = document.createElement('div');
   host.setAttribute('aria-hidden', 'true');
   host.inert = true;
   Object.assign(host.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      opacity: '0',
      pointerEvents: 'none',
      zIndex: '-1',
   });
   const target = document.createElement('div');
   Object.assign(target.style, {
      width: `${WIDTH}px`,
      height: `${HEIGHT}px`,
      overflow: 'hidden',
   });
   host.appendChild(target);
   document.body.appendChild(host);
   const root = createRoot(target);

   // 시간이 지나 먼저 끝낸 경우, 뒤늦게 이어지는 작업이 더 진행하지 않게 알려 준다.
   let finished = false;
   let timer: ReturnType<typeof setTimeout> | undefined;

   const capture = async (): Promise<File | null> => {
      const preview = { ...content, rows: content.rows.slice(0, CAPTURE_ROWS) };
      // 화면 갱신 중에 불려도 오류가 나지 않도록 동기로 밀어 넣지 않고(flushSync 안 씀) 다음 화면 갱신을 기다린다.
      root.render(
         <SiteDisplayWidthContext value={SIZE}>
            <SiteRenderer site={preview} />
         </SiteDisplayWidthContext>,
      );
      await nextFrame();
      await nextFrame();
      await document.fonts.ready;
      if (finished) return null;

      // 찍는 영역(630px) 안에 있는 사진만 기다린다. 그 밖의 사진은 지연 로딩으로 받지 않아 영영 안 올 수 있다.
      const visible = [...target.querySelectorAll('img')].filter(
         (img) => img.getBoundingClientRect().top < HEIGHT,
      );
      await Promise.race([
         Promise.all(visible.map(waitForImage)),
         new Promise<void>((resolve) => setTimeout(resolve, IMAGE_WAIT_MS)),
      ]);
      if (finished) return null;

      // 라이브러리는 용량이 있어서 캡처할 때만 받는다.
      const { domToCanvas } = await import('modern-screenshot');
      if (finished) return null;
      const canvas = await domToCanvas(target, { width: WIDTH, height: HEIGHT });
      const blob = await new Promise<Blob | null>((resolve) =>
         canvas.toBlob(resolve, 'image/jpeg', 0.85),
      );
      return blob ? new File([blob], 'site-capture.jpg', { type: 'image/jpeg' }) : null;
   };

   try {
      return await Promise.race([
         capture(),
         new Promise<null>((resolve) => {
            timer = setTimeout(() => resolve(null), CAPTURE_TIMEOUT_MS);
         }),
      ]);
   } catch {
      return null;
   } finally {
      // 끝나든, 실패하든, 시간이 지나든 그려 둔 화면은 반드시 치운다.
      finished = true;
      clearTimeout(timer);
      root.unmount();
      host.remove();
   }
}
