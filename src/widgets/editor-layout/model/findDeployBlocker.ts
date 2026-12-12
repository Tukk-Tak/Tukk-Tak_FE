import type { Section } from '@/entities/block';
import type { SiteContent } from '@/entities/site';
import { isDefaultText } from '../ui/element/isDefaultText';

// 필수 필드의 값. 목록은 entities/block/model/required.ts 와 맞춘다.
function requiredValues(section: Section): string[] {
   switch (section.type) {
      case 'header':
      case 'footer':
         return [section.content.brandName];
      case 'hero':
         return [section.content.title];
      case 'text':
         return [section.content.body];
      case 'list':
         return section.content.items.map((item) => item.name);
      default:
         return [];
   }
}

// 지금 구조(variant)에서 화면에 나오는 내용. 값은 있어도 보이지 않는 글자는 검사하지 않는다.
function visibleContent(section: Section): unknown {
   // 컴팩트 타일은 항목 설명을 보여 주지 않는다.
   if (section.type === 'list' && section.variant === 'compact') {
      const { items } = section.content;
      return {
         ...section.content,
         items: items.map((item) => ({ ...item, description: undefined })),
      };
   }
   // 간단한 푸터는 이메일과 사업자 정보를 보여 주지 않는다.
   if (section.type === 'footer' && section.variant !== 'info') {
      return { ...section.content, email: undefined, businessInfo: undefined };
   }
   return section.content;
}

// 블록 내용 안의 모든 글자. 선택 항목에 남은 기본 문구도 공개 사이트에 그대로 보이므로 함께 본다.
function allTexts(value: unknown): string[] {
   if (typeof value === 'string') return [value];
   if (Array.isArray(value)) return value.flatMap(allTexts);
   if (typeof value === 'object' && value !== null) return Object.values(value).flatMap(allTexts);
   return [];
}

// 배포하면 안 되는 첫 번째 블록을 찾는다. (필수 항목이 비었거나, 고치지 않은 기본 문구가 있는 블록) 없으면 null이다.
export function findDeployBlocker(site: SiteContent): Section | null {
   const sections = site.rows.flatMap((row) => row.sections);
   return (
      sections.find(
         (section) =>
            requiredValues(section).some((value) => !value.trim()) ||
            allTexts(visibleContent(section)).some(isDefaultText),
      ) ?? null
   );
}
