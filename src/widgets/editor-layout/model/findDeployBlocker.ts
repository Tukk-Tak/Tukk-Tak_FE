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
            allTexts(section.content).some(isDefaultText),
      ) ?? null
   );
}
