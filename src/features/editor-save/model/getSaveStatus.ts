export interface LastSaved {
   at: string; // 서버가 준 저장 시각 '2026-11-26T20:57:56'
   auto: boolean;
}

export interface SaveStatus {
   text: string;
   // 아직 저장되지 않은 내용이 있어 저장 버튼에 점을 찍어야 하는지
   unsaved: boolean;
}

// '2026-12-05T14:03:22' → '12.05. 14:03:22'. 한국 시간으로 보고 글자 그대로 쓴다.
function formatSavedAt(value: string): string {
   const match = /^\d{4}-(\d{2})-(\d{2})T(\d{2}:\d{2}(?::\d{2})?)/.exec(value);
   return match ? `${match[1]}.${match[2]}. ${match[3]}` : '';
}

// 헤더의 저장 버튼 왼쪽에 보여 줄 문구
export function getSaveStatus({
   saving,
   failed,
   unsaved,
   lastSaved,
}: {
   saving: boolean;
   failed: boolean;
   unsaved: boolean; // 한 번도 저장하지 않았거나, 저장한 뒤에 고쳤다.
   lastSaved: LastSaved | null;
}): SaveStatus {
   if (saving) return { text: '저장 중…', unsaved };
   if (failed) return { text: '저장에 실패했어요', unsaved: true };
   if (unsaved) return { text: '저장되지 않은 변경사항', unsaved: true };
   if (!lastSaved) return { text: '', unsaved: false };

   const label = lastSaved.auto ? '자동 저장 완료' : '저장 완료';
   return { text: `${formatSavedAt(lastSaved.at)} ${label}`.trim(), unsaved: false };
}
