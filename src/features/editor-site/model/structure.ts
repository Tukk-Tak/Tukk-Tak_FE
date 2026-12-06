import {
   getBlockVariants,
   isHalfWidthCapable,
   type BlockType,
   type FooterContent,
   type GalleryContent,
   type HeaderContent,
   type HeroContent,
   type ListContent,
   type Section,
   type TextContent,
   isBlockPlaceholder,
} from '@/entities/block';
import type { Row } from '@/entities/site';
import { isTemplateSampleText } from '@/entities/template';

// 사이트의 줄(row) 구성을 바꾸는 순수 함수 모음. 새 배열을 돌려주고 받은 배열은 바꾸지 않는다.
// 규칙
// - 헤더는 맨 위, 푸터는 맨 아래에 고정이고, 각각 최대 1개이다. (둘 다 전체 폭 전용이라 항상 혼자 한 줄이다)
// - 한 줄에는 블록이 1개(전체 폭) 또는 2개(50:50)이다. 나란히 놓으려면 두 블록이 모두 반폭 가능해야 한다.
// - 나란히 놓인 두 블록 중 하나가 빠지면 남은 블록은 전체 폭 줄이 된다.
// 줄과 블록의 id는 호출하는 쪽에서 정해서 넘긴다. (이 파일의 함수는 같은 입력이면 항상 같은 결과를 돌려준다)

export type PinnedType = Extract<BlockType, 'header' | 'footer'>;

export function isPinnedType(type: BlockType): type is PinnedType {
   return type === 'header' || type === 'footer';
}

export function hasBlockType(rows: Row[], type: BlockType): boolean {
   return rows.some((row) => row.sections.some((section) => section.type === type));
}

export function findSection(rows: Row[], sectionId: string): { row: Row; section: Section } | null {
   for (const row of rows) {
      const section = row.sections.find((item) => item.id === sectionId);
      if (section) return { row, section };
   }
   return null;
}

// 헤더 또는 푸터 블록의 상호명. 그 블록이 없으면 undefined 이다.
function findBrandName(rows: Row[], type: PinnedType): { id: string; name: string } | undefined {
   const section = rows.flatMap((row) => row.sections).find((item) => item.type === type);
   if (!section) return undefined;
   return { id: section.id, name: (section.content as HeaderContent | FooterContent).brandName };
}

// 고정이 아닌 줄을 넣을 수 있는 자리의 범위. (헤더가 있으면 0번 줄 뒤부터, 푸터가 있으면 푸터 앞까지)
function insertRange(rows: Row[]): { min: number; max: number } {
   const first = rows[0]?.sections[0];
   const last = rows[rows.length - 1]?.sections[0];
   return {
      min: first?.type === 'header' ? 1 : 0,
      max: last?.type === 'footer' ? rows.length - 1 : rows.length,
   };
}

function clamp(value: number, min: number, max: number) {
   return Math.min(Math.max(value, min), max);
}

// 블록 한 개를 줄에서 뺀다. 줄에 남는 블록이 없으면 줄도 없앤다.
function detach(rows: Row[], sectionId: string): { rows: Row[]; section: Section } | null {
   const found = findSection(rows, sectionId);
   if (!found) return null;

   const rest = rows.flatMap((row): Row[] => {
      if (row.id !== found.row.id) return [row];
      const remaining = row.sections.filter((section) => section.id !== sectionId);
      return remaining.length === 0 ? [] : [{ ...row, sections: [remaining[0]] }];
   });
   return { rows: rest, section: found.section };
}

// 새 블록을 넣는다. 헤더는 맨 위, 푸터는 맨 아래, 나머지는 푸터 바로 앞(푸터가 없으면 맨 끝)에 들어간다.
// 헤더와 푸터는 이미 있으면 넣지 않는다. 새 푸터의 상호명은 헤더에 적힌 이름으로 채운다.
export function addSection(rows: Row[], section: Section, rowId: string): Row[] {
   if (isPinnedType(section.type) && hasBlockType(rows, section.type)) return rows;

   const row: Row = { id: rowId, sections: [section] };
   if (section.type === 'header') return [row, ...rows];
   if (section.type === 'footer') {
      const headerName = findBrandName(rows, 'header')?.name;
      if (!headerName?.trim()) return [...rows, row];
      const content = { ...section.content, brandName: headerName };
      return [...rows, { ...row, sections: [{ ...section, content }] }];
   }

   const { max } = insertRange(rows);
   return [...rows.slice(0, max), row, ...rows.slice(max)];
}

// 블록을 지운다. 나란히 놓인 블록이었다면 남은 블록이 전체 폭 줄이 된다.
export function removeSection(rows: Row[], sectionId: string): Row[] {
   return detach(rows, sectionId)?.rows ?? rows;
}

// 블록을 다른 줄의 앞이나 뒤로 옮겨 자기만의 전체 폭 줄로 만든다. (나란히 있던 블록이면 줄에서 빠진다)
// 헤더와 푸터는 옮길 수 없고, 다른 블록도 헤더 앞이나 푸터 뒤로는 갈 수 없다.
export function moveSectionToRow(
   rows: Row[],
   sectionId: string,
   targetRowId: string,
   position: 'before' | 'after',
   newRowId: string,
): Row[] {
   const found = findSection(rows, sectionId);
   if (!found || isPinnedType(found.section.type)) return rows;
   // 혼자 있던 줄을 자기 줄 앞뒤로 옮기는 것은 제자리이다.
   if (found.row.id === targetRowId && found.row.sections.length === 1) return rows;

   const detached = detach(rows, sectionId);
   if (!detached) return rows;

   const targetIndex = detached.rows.findIndex((row) => row.id === targetRowId);
   if (targetIndex < 0) return rows;

   const { min, max } = insertRange(detached.rows);
   const index = clamp(targetIndex + (position === 'after' ? 1 : 0), min, max);
   const row: Row = { id: newRowId, sections: [detached.section] };
   return [...detached.rows.slice(0, index), row, ...detached.rows.slice(index)];
}

// 나란히 놓을 수 없는 이유. 'ok'이면 놓을 수 있다.
// activeFullOnly: 끄는 블록이 전체 폭 전용 / targetFullOnly: 놓을 곳의 블록이 전체 폭 전용
// targetFull: 놓을 줄에 이미 두 개가 있음 / self: 자기 줄에는 놓을 수 없음
export type PairStatus = 'ok' | 'activeFullOnly' | 'targetFullOnly' | 'targetFull' | 'self';

export function getPairStatus(rows: Row[], sectionId: string, targetRowId: string): PairStatus {
   const active = findSection(rows, sectionId);
   const target = rows.find((row) => row.id === targetRowId);
   if (!active || !target) return 'self';
   if (active.row.id === target.id) return 'self';
   if (!isHalfWidthCapable(active.section.type, active.section.variant)) return 'activeFullOnly';
   if (target.sections.length >= 2) return 'targetFull';
   const [targetSection] = target.sections;
   if (!isHalfWidthCapable(targetSection.type, targetSection.variant)) return 'targetFullOnly';
   return 'ok';
}

// 블록을 다른 줄의 오른쪽에 놓아 나란히 만든다. 놓을 수 없으면 그대로 돌려준다.
export function pairSection(rows: Row[], sectionId: string, targetRowId: string): Row[] {
   if (getPairStatus(rows, sectionId, targetRowId) !== 'ok') return rows;

   const detached = detach(rows, sectionId);
   if (!detached) return rows;

   return detached.rows.map((row) =>
      row.id === targetRowId ? { ...row, sections: [row.sections[0], detached.section] } : row,
   );
}

// 나란히 놓인 두 블록의 좌우를 바꾼다.
export function swapRow(rows: Row[], rowId: string): Row[] {
   return rows.map((row) =>
      row.id === rowId && row.sections.length === 2
         ? { ...row, sections: [row.sections[1], row.sections[0]] }
         : row,
   );
}

// 나란히 놓인 줄을 둘로 나눈다. 왼쪽 블록은 그 줄에 남고, 오른쪽 블록은 바로 아래 새 줄이 된다.
export function unpairRow(rows: Row[], rowId: string, newRowId: string): Row[] {
   return rows.flatMap((row): Row[] => {
      if (row.id !== rowId || row.sections.length !== 2) return [row];
      const [left, right] = row.sections;
      return [
         { ...row, sections: [left] },
         { id: newRowId, sections: [right] },
      ];
   });
}

// 블록 내용의 일부만 바꾸는 값. 어느 블록의 내용이든 담을 수 있게 모든 내용 타입을 합쳐 모든 항목을 선택으로 둔다.
// (어느 블록에 어떤 항목을 넣는지는 편집 화면이 블록 종류에 맞게 정한다)
export type ContentPatch = Partial<
   HeaderContent & HeroContent & TextContent & ListContent & GalleryContent & FooterContent
>;

// 블록 한 개를 바꾼다. 바뀐 것이 없으면 받은 줄 배열을 그대로 돌려줘서 화면이 다시 그려지지 않게 한다.
function updateSection(
   rows: Row[],
   sectionId: string,
   update: (section: Section) => Section,
): Row[] {
   const found = findSection(rows, sectionId);
   if (!found) return rows;
   const next = update(found.section);
   if (next === found.section) return rows;

   return rows.map((row) =>
      row.id !== found.row.id
         ? row
         : {
              ...row,
              sections: row.sections.map((section) =>
                 section.id === sectionId ? next : section,
              ) as Row['sections'],
           },
   );
}

// 블록 내용의 일부를 바꾼다. 패치에 없는 항목은 그대로 둔다.
// 패치의 모든 값이 이미 같은 값이면(예: 이미 선택된 정렬 버튼을 다시 누름) 바뀐 것이 없으므로 기존 블록을 그대로 돌려준다.
// (배열이나 객체 값은 새로 만든 것이라 항상 바뀐 것으로 본다)
export function updateSectionContent(rows: Row[], sectionId: string, patch: ContentPatch): Row[] {
   return updateSection(rows, sectionId, (section) => {
      const content = section.content as unknown as Record<string, unknown>;
      const unchanged = Object.entries(patch).every(([key, value]) =>
         Object.is(content[key], value),
      );
      return unchanged
         ? section
         : ({ ...section, content: { ...section.content, ...patch } } as Section);
   });
}

// 헤더의 상호명이 바뀌면 따로 정하지 않은 푸터의 상호명도 함께 바꾼다. (before: 바꾸기 전, after: 헤더를 바꾼 뒤)
// 따로 정했는지는 저장하지 않고 바꾸기 직전의 값으로 판단한다. 푸터가 헤더와 같거나, 비었거나, 기본 문구 그대로면 따라간다.
export function syncFooterName(before: Row[], after: Row[]): Row[] {
   const previous = findBrandName(before, 'header');
   const next = findBrandName(after, 'header');
   const footer = findBrandName(after, 'footer');
   if (!previous || !next || !footer || previous.name === next.name) return after;

   const follows =
      footer.name === previous.name ||
      footer.name.trim() === '' ||
      isBlockPlaceholder(footer.name) ||
      isTemplateSampleText(footer.name);
   return follows ? updateSectionContent(after, footer.id, { brandName: next.name }) : after;
}

// 블록의 구조(variant)를 바꾼다. 입력한 내용은 그대로 두고, 전체 폭 전용 구조로 바꾸면 나란히 놓인 상태를 푼다.
// 나란히 풀 때 줄의 왼쪽 블록은 그 줄에 남고 오른쪽 블록은 바로 아래 새 줄이 되므로, 보이는 순서는 그대로이다.
export function changeVariant(
   rows: Row[],
   sectionId: string,
   variant: string,
   newRowId: string,
): { rows: Row[]; unpaired: boolean } {
   const found = findSection(rows, sectionId);
   if (!found || found.section.variant === variant) return { rows, unpaired: false };
   // 그 블록 종류에 없는 구조는 받지 않는다.
   if (!getBlockVariants(found.section.type).some((meta) => meta.value === variant)) {
      return { rows, unpaired: false };
   }

   const changed = updateSection(
      rows,
      sectionId,
      (section) => ({ ...section, variant }) as Section,
   );
   const mustUnpair =
      found.row.sections.length === 2 && !isHalfWidthCapable(found.section.type, variant);
   if (!mustUnpair) return { rows: changed, unpaired: false };

   return { rows: unpairRow(changed, found.row.id, newRowId), unpaired: true };
}

// 같은 칸에 이어지는 입력(글자 입력 등)인지 가려내는 키. 키가 같은 연속 변경은 되돌리기 한 번으로 묶는다.
// 묶으면 안 되는 변경(항목 추가·삭제, 순서 바꾸기, 사진 바꾸기)이면 undefined 이다.
// - 글자나 숫자 같은 값: 항목 이름이 키이다.
// - 목록: 같은 길이에서 항목 하나만 바뀌었을 때만 키가 있고, 키에는 그 항목과 바뀐 값의 이름이 들어간다.
//   (이름을 고치다 가격을 고치면 다른 입력이므로 따로 기록된다)
export function getTypingKey(
   rows: Row[],
   sectionId: string,
   patch: ContentPatch,
): string | undefined {
   const section = findSection(rows, sectionId)?.section;
   if (!section) return undefined;
   const content = section.content as unknown as Record<string, unknown>;

   const parts: string[] = [];
   for (const [field, next] of Object.entries(patch)) {
      const previous = content[field];
      if (Array.isArray(next)) {
         if (!Array.isArray(previous) || previous.length !== next.length) return undefined;
         const changed = next.flatMap((item, index) => (item === previous[index] ? [] : [index]));
         if (changed.length !== 1) return undefined;
         const index = changed[0];
         const before = previous[index];
         const after = next[index];
         if (typeof after === 'object' && after !== null && typeof before === 'object') {
            const record = after as Record<string, unknown>;
            const props = Object.keys(record)
               .filter((prop) => record[prop] !== (before as Record<string, unknown>)[prop])
               .sort();
            // 값이 객체인 칸(사진 등)이 바뀐 것이면 글자 입력으로 보지 않는다.
            if (props.some((prop) => typeof record[prop] === 'object' && record[prop] !== null)) {
               return undefined;
            }
            const itemId = typeof record.id === 'string' ? record.id : index;
            parts.push(`${field}:${itemId}:${props.join('+')}`);
         } else {
            parts.push(`${field}:${index}`);
         }
      } else if (typeof next === 'object' && next !== null) {
         return undefined;
      } else {
         parts.push(field);
      }
   }
   return `${sectionId}:${parts.sort().join(',')}`;
}
