// 로그인 확인이나 사이트 불러오기를 기다리는 동안의 화면
export function EditorLoading() {
   return (
      <p role="status" className="flex h-dvh items-center justify-center text-sm text-black/50">
         사이트를 불러오는 중이에요
      </p>
   );
}
