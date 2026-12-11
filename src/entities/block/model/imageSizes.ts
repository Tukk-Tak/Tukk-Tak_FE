import { createContext, useContext } from 'react';

// 사이트를 그리는 기준 폭. (에디터 PC 화면과 같다)
const SITE_WIDTH = 1440;

// 사이트가 실제 화면에 보이는 폭(px). 줄여서 보여 주는 곳(내 사이트 미리보기)만 알려 준다.
// 미리보기는 1200px로 그린 뒤 CSS로 줄여서, 알려 주지 않으면 브라우저가 큰 사진을 고른다.
export const SiteDisplayWidthContext = createContext<number | null>(null);

// 블록 사진의 sizes. fraction은 사이트 폭에서 사진이 차지하는 대략의 비율이다. (전체 1, 반 칸 0.5)
// 정확하지 않아도 된다. 조금 크게 잡으면 조금 큰 사진을 받을 뿐 흐려지지 않는다.
export function useBlockImageSizes(fraction = 1): string {
   const displayWidth = useContext(SiteDisplayWidthContext);
   if (displayWidth) return `${Math.ceil(displayWidth * fraction)}px`;
   return `(max-width: ${SITE_WIDTH}px) ${Math.round(fraction * 100)}vw, ${Math.round(SITE_WIDTH * fraction)}px`;
}
