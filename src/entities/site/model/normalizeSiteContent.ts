import type { Section } from '@/entities/block';
import type { Row, SiteContent, ThemeConfig } from '../types';

// 서버에서 받은 사이트 내용 중 화면이 쓰는 부분. 값이 빠져 있을 수 있다.
export interface SiteContentRaw {
   theme?: ThemeConfig | null;
   rows?: {
      id?: string;
      sections?: { id?: string; type?: string; variant?: string; content?: object }[];
   }[];
}

type RawContent = Record<string, unknown>;

const BLOCK_TYPES = ['header', 'hero', 'text', 'list', 'gallery', 'footer'];

// 화면이 반드시 있다고 보고 읽는 값을 채운다. (없으면 그리다가 오류가 난다.)
function fillContent(type: string, content: RawContent, sectionId: string): RawContent {
   switch (type) {
      case 'header':
      case 'footer':
         return { ...content, brandName: content.brandName ?? '' };
      case 'hero':
         return { ...content, title: content.title ?? '' };
      case 'text':
         return { ...content, body: content.body ?? '' };
      case 'gallery':
         return { ...content, images: content.images ?? [] };
      case 'list': {
         const items = (content.items ?? []) as RawContent[];
         return {
            ...content,
            items: items.map((item, index) => ({
               ...item,
               id: item.id ?? `${sectionId}-item-${index + 1}`,
               name: item.name ?? '',
            })),
         };
      }
      default:
         return content;
   }
}

// 서버가 준 내용을 에디터가 쓰는 모양으로 맞춘다. 줄·블록·목록 항목의 id는 선택과 순서 이동에 필요해서 없으면 만든다.
// 알 수 없는 종류의 블록과 빈 줄은 뺀다.
export function normalizeSiteContent({ theme, rows }: SiteContentRaw): SiteContent {
   const normalized = (rows ?? []).map((row, rowIndex) => {
      const sections = (row.sections ?? [])
         .filter((section) => BLOCK_TYPES.includes(section.type ?? ''))
         .map((section, index) => {
            const id = section.id ?? `section-${rowIndex + 1}-${index + 1}`;
            return {
               ...section,
               id,
               content: fillContent(section.type as string, { ...section.content }, id),
            } as unknown as Section;
         });
      return { id: row.id ?? `row-${rowIndex + 1}`, sections } as unknown as Row;
   });

   return { theme: theme ?? {}, rows: normalized.filter((row) => row.sections.length > 0) };
}
