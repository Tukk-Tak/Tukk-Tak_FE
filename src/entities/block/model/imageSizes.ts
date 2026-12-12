'use client';

// 서버 컴포넌트(배포된 사이트 페이지)가 entities/block 입구(index)를 거쳐 이 파일을 가져오므로, 클라이언트 파일로 표시한다.
// (표시하지 않으면 서버에서 createContext를 쓸 수 없다는 빌드 오류가 난다.)
import { createContext, useContext } from 'react';

// 사이트를 그리는 기준 폭. (에디터 PC 화면과 같다)
const SITE_WIDTH = 1440;
// 사진과 글이 나란히 놓이기 시작하는 블록 폭(@2xl = 42rem). 이보다 좁으면 위아래로 쌓여서 사진이 블록 전체 폭을 쓴다.
const SIDE_BY_SIDE_MIN = 672;

// 사이트를 줄여서 보여 주는 곳(에디터 캔버스, 내 사이트 미리보기)이 알려 주는 폭(px).
// - layout: 사이트를 배치한 폭. 블록이 나란히 놓일지(컨테이너 쿼리)는 이 폭으로 정해진다.
// - display: 줄인 뒤 화면에 실제로 보이는 폭. 받을 사진 크기는 이 폭으로 정한다.
// 알려 주지 않으면 사이트가 화면 폭 그대로 보인다고 본다.
export interface SiteDisplayWidth {
   layout: number;
   display: number;
}
export const SiteDisplayWidthContext = createContext<SiteDisplayWidth | null>(null);

interface BlockImageSizesOptions {
   // 사이트 폭에서 사진이 차지하는 대략의 비율. (전체 1, 반 칸 0.5)
   fraction?: number;
   // true: 넓으면 글과 나란히(fraction), 좁으면 위아래로 쌓여 전체 폭(1)을 쓰는 사진. (분할 히어로·줄글·지그재그 목록)
   stacksWhenNarrow?: boolean;
}

// 블록 사진의 sizes. 정확하지 않아도 되지만 실제보다 작게 잡으면 사진이 흐려지므로, 애매하면 크게 잡는다.
export function useBlockImageSizes({
   fraction = 1,
   stacksWhenNarrow = false,
}: BlockImageSizesOptions = {}): string {
   const known = useContext(SiteDisplayWidthContext);

   if (known) {
      const stacked = stacksWhenNarrow && known.layout < SIDE_BY_SIDE_MIN;
      return `${Math.ceil(known.display * (stacked ? 1 : fraction))}px`;
   }

   const wide = `(max-width: ${SITE_WIDTH}px) ${Math.round(fraction * 100)}vw, ${Math.round(SITE_WIDTH * fraction)}px`;
   // 화면 폭만 알 수 있어서, 좁은 화면이면 블록도 좁아 위아래로 쌓인다고 본다.
   return stacksWhenNarrow ? `(max-width: ${SIDE_BY_SIDE_MIN - 1}px) 100vw, ${wide}` : wide;
}
