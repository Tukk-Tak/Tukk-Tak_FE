import type { BlockImage, Section } from '@/entities/block';
import type { SiteContent } from '../types';

// 사진 주소가 공유 미리보기(OG)에 쓸 수 있는 모양인지. 서버에 올린 사진은 https 주소이고,
// 아직 올리지 않은 임시 주소(blob:)나 빈 값은 다른 사람의 컴퓨터에서 열 수 없으므로 쓰지 않는다.
function usableUrl(image: BlockImage | undefined): string | undefined {
   const url = image?.url?.trim();
   return url && /^https?:\/\//.test(url) ? url : undefined;
}

// 블록이 배포한 사이트에서 실제로 보여 주는 사진의 주소들. 모양을 바꿔도 사진 값은 남는데,
// 일부 모양은 그 사진을 그리지 않으므로(방문자가 본 적 없는 사진이 공유되지 않게) 보이는 것만 꼽는다.
// 블록의 모양(variant)별 표시 규칙은 각 블록의 화면 코드와 같아야 한다.
function shownImageUrls(section: Section): (string | undefined)[] {
   switch (section.type) {
      case 'hero':
         return section.variant === 'textOnly' ? [] : [usableUrl(section.content.image)];
      case 'text':
         return section.variant === 'withImage' ? [usableUrl(section.content.image)] : [];
      case 'list':
         return section.variant === 'compact'
            ? []
            : section.content.items.map((item) => usableUrl(item.image));
      case 'gallery':
         // 한 장형은 첫 칸만 보여 준다. (첫 칸이 비면 블록 자체가 빠진다)
         return section.variant === 'single'
            ? [usableUrl(section.content.images[0])]
            : section.content.images.map(usableUrl);
      default:
         return [];
   }
}

// 링크를 공유할 때 미리보기에 보여 줄 사이트의 대표 사진.
// 위에서부터 훑으며, 히어로 사진이 있으면 그것을 쓰고 없으면 처음 나오는 사진을 쓴다.
// 헤더의 로고는 작고 비율이 달라서 제외한다. 사진이 하나도 없으면 undefined(서비스 기본 이미지를 쓴다).
export function getSiteShareImage(site: SiteContent): string | undefined {
   const sections = site.rows.flatMap((row) => row.sections);

   const heroUrl = sections
      .filter((section) => section.type === 'hero')
      .flatMap(shownImageUrls)
      .find(Boolean);
   if (heroUrl) return heroUrl;

   return sections.flatMap(shownImageUrls).find(Boolean);
}
