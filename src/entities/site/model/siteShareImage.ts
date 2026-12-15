import type { BlockImage } from '@/entities/block';
import type { SiteContent } from '../types';

// 사진 주소가 공유 미리보기(OG)에 쓸 수 있는 모양인지. 서버에 올린 사진은 https 주소이고,
// 아직 올리지 않은 임시 주소(blob:)나 빈 값은 다른 사람의 컴퓨터에서 열 수 없으므로 쓰지 않는다.
function usableUrl(image: BlockImage | undefined): string | undefined {
   const url = image?.url?.trim();
   return url && /^https?:\/\//.test(url) ? url : undefined;
}

// 링크를 공유할 때 미리보기에 보여 줄 사이트의 대표 사진.
// 위에서부터 훑으며, 히어로 사진이 있으면 그것을 쓰고 없으면 처음 나오는 사진을 쓴다.
// 헤더의 로고는 작고 비율이 달라서 제외한다. 사진이 하나도 없으면 undefined(서비스 기본 이미지를 쓴다).
export function getSiteShareImage(site: SiteContent): string | undefined {
   const sections = site.rows.flatMap((row) => row.sections);

   for (const section of sections) {
      if (section.type !== 'hero') continue;
      const url = usableUrl(section.content.image);
      if (url) return url;
   }

   for (const section of sections) {
      let urls: (string | undefined)[] = [];
      if (section.type === 'text') urls = [usableUrl(section.content.image)];
      else if (section.type === 'list') urls = section.content.items.map((i) => usableUrl(i.image));
      else if (section.type === 'gallery') urls = section.content.images.map(usableUrl);
      const found = urls.find(Boolean);
      if (found) return found;
   }
   return undefined;
}
