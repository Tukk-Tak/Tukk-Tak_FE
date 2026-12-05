// 글자를 클립보드에 복사한다. 복사했으면 true이다.
// navigator.clipboard는 https(와 localhost)에서만 있어서, http로 배포한 화면에서는 예전 방식(execCommand)으로 복사한다.
export async function copyText(text: string): Promise<boolean> {
   try {
      await navigator.clipboard.writeText(text);
      return true;
   } catch {
      return copyWithSelection(text);
   }
}

// 화면에 보이지 않는 입력 칸에 글자를 넣고 선택해서 복사한다.
function copyWithSelection(text: string): boolean {
   const previouslyFocused = document.activeElement as HTMLElement | null;
   const field = document.createElement('textarea');
   field.value = text;
   field.readOnly = true;
   field.style.position = 'fixed';
   field.style.opacity = '0';
   document.body.appendChild(field);
   try {
      field.select();
      return document.execCommand('copy');
   } catch {
      return false;
   } finally {
      field.remove();
      previouslyFocused?.focus();
   }
}
