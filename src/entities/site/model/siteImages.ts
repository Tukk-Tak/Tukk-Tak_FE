import type { BlockImage, Section } from '@/entities/block';
import type { SiteContent } from '../types';

// 블록 안의 모든 사진에 함수를 적용한 새 블록을 돌려준다. 사진이 들어갈 수 있는 자리는 여기 한 곳에서 관리한다.
function mapSectionImages(section: Section, map: (image: BlockImage) => BlockImage): Section {
   const mapOptional = (image: BlockImage | undefined) => image && map(image);

   switch (section.type) {
      case 'header':
         return {
            ...section,
            content: { ...section.content, logo: mapOptional(section.content.logo) },
         };
      case 'hero':
         return {
            ...section,
            content: { ...section.content, image: mapOptional(section.content.image) },
         };
      case 'text':
         return {
            ...section,
            content: { ...section.content, image: mapOptional(section.content.image) },
         };
      case 'list':
         return {
            ...section,
            content: {
               ...section.content,
               items: section.content.items.map((item) => ({
                  ...item,
                  image: mapOptional(item.image),
               })),
            },
         };
      case 'gallery':
         return {
            ...section,
            content: { ...section.content, images: section.content.images.map(map) },
         };
      default:
         return section;
   }
}

export function mapSiteImages(
   rows: SiteContent['rows'],
   map: (image: BlockImage) => BlockImage,
): SiteContent['rows'] {
   return rows.map((row) => ({
      ...row,
      sections: row.sections.map((section) =>
         mapSectionImages(section, map),
      ) as typeof row.sections,
   }));
}

// 아직 서버에 올리지 않은 사진(브라우저 임시 주소)의 목록. 같은 주소는 한 번만 담는다.
export function getLocalImageUrls(rows: SiteContent['rows']): string[] {
   const urls = new Set<string>();
   mapSiteImages(rows, (image) => {
      if (image.url.startsWith('blob:')) urls.add(image.url);
      return image;
   });
   return [...urls];
}
