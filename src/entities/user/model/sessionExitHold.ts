// 저장하지 않은 내용이 있어서 "로그인이 풀려도 바로 내보내면 안 되는" 화면의 수를 센다.
// 직접 로그아웃은 헤더 메뉴가 메인으로 보내는데, 이런 화면이 열려 있으면 이동하지 않고 화면이 모달로 묻게 맡긴다.
// (메뉴가 먼저 이동해 버리면 쓰던 내용이 사라진다.) 화면은 useSessionEnd가 알아서 등록하고 해제한다.
let holds = 0;

// 나가기를 보류한다고 등록하고, 해제하는 함수를 돌려준다. (두 번 불러도 한 번만 해제된다.)
export function holdSessionExit(): () => void {
   holds += 1;
   let released = false;
   return () => {
      if (released) return;
      released = true;
      holds -= 1;
   };
}

export function isSessionExitHeld(): boolean {
   return holds > 0;
}
