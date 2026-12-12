import type { BlockImage, Section } from '@/entities/block';
import type { Row, SiteContent } from '../types';

// 주소가 있는 사진만 남긴다.
function filled(image: BlockImage | undefined): BlockImage | undefined {
   return image?.url?.trim() ? image : undefined;
}

// 블록에서 비어 있는 사진 자리를 뺀다. 보여 줄 것이 남지 않는 블록은 null이다.
function withoutEmptyImages(section: Section): Section | null {
   switch (section.type) {
      case 'header':
         return {
            ...section,
            content: { ...section.content, logo: filled(section.content.logo) },
         };
      case 'hero': {
         const image = filled(section.content.image);
         return {
            ...section,
            // 큰 사진형은 사진이 없어도 사진 자리를 그리므로 글만 있는 모양으로 바꾼다.
            variant: section.variant === 'fullImage' && !image ? 'textOnly' : section.variant,
            content: { ...section.content, image },
         };
      }
      case 'text':
         return {
            ...section,
            content: { ...section.content, image: filled(section.content.image) },
         };
      case 'list':
         return {
            ...section,
            content: {
               ...section.content,
               items: section.content.items.map((item) => ({
                  ...item,
                  image: filled(item.image),
               })),
            },
         };
      case 'gallery': {
         // 한 장형은 첫 번째 칸만 보여 주므로, 뒤 칸의 사진이 대신 나오지 않게 첫 칸만 본다.
         const slots =
            section.variant === 'single'
               ? section.content.images.slice(0, 1)
               : section.content.images;
         const images = slots.filter((image) => filled(image));
         return images.length > 0 ? { ...section, content: { images } } : null;
      }
      default:
         return section;
   }
}

// 배포한 사이트에서 빈 사진 자리가 회색 상자로 보이지 않게 내용을 정리한다.
// 에디터와 미리보기는 사진을 넣을 자리를 알려 줘야 하므로 쓰지 않는다.
export function removeEmptyImages(site: SiteContent): SiteContent {
   const rows = site.rows.map((row) => ({
      ...row,
      sections: row.sections
         .map(withoutEmptyImages)
         .filter((section): section is Section => section !== null) as Row['sections'],
   }));
   return { ...site, rows: rows.filter((row) => row.sections.length > 0) };
}
