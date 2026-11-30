export const ACCESS_TOKEN_KEY = 'ttukttak:access-token';

// 액세스 토큰(로그인 증명서)을 브라우저 저장소에 보관한다.
// 서버가 재발급 API 없이 쓰기로 해서, 새로고침해도 로그인이 이어지려면 저장소에 두어야 한다.
// 로그인 상태 유지를 체크하면 localStorage(브라우저를 닫아도 유지), 해제하면 sessionStorage(탭을 닫으면 로그아웃)에 둔다.
// 토큰 수명은 약 30분이라, 지나면 서버가 401을 주고 apiClient가 로그아웃으로 처리한다.

// 쿠키를 막은 브라우저나 제한된 iframe에서는 저장소 속성을 읽는 것만으로 예외가 난다.
// 그래서 접근 자체를 개별로 보호하고, 쓸 수 있는 저장소만 돌려준다.
function storages(): Storage[] {
   const available: Storage[] = [];
   for (const name of ['sessionStorage', 'localStorage'] as const) {
      try {
         available.push(window[name]);
      } catch {
         // 접근이 막힌 저장소는 건너뛴다.
      }
   }
   return available;
}

// 저장소에 쓰지 못했을 때만 쓰는 비상용 보관 변수다. (저장소를 막은 브라우저 등)
// 저장소가 정상일 때는 항상 null이라서, 다른 탭에서 로그아웃해 저장소가 비면 이 탭도 같이 로그아웃된다.
// 대신 이 경우의 로그인은 이 페이지가 열려 있는 동안만 유지되고, 새로고침하면 풀린다.
let memoryToken: string | null = null;

// 서버 렌더링 중에는 브라우저 저장소가 없으므로 토큰도 없다.
export function getAccessToken(): string | null {
   if (typeof window === 'undefined') return null;
   for (const storage of storages()) {
      try {
         const token = storage.getItem(ACCESS_TOKEN_KEY);
         if (token) return token;
      } catch {
         // 저장소를 읽을 수 없으면 아래 비상용 변수를 본다.
      }
   }
   return memoryToken;
}

export function clearAccessToken() {
   memoryToken = null;
   for (const storage of storages()) {
      try {
         storage.removeItem(ACCESS_TOKEN_KEY);
      } catch {
         // 저장소에 접근할 수 없으면 지울 것도 없다.
      }
   }
}

// 토큰 재발급으로 받은 새 토큰을 지금 토큰이 있는 곳에 그대로 덮어쓴다.
// saveAccessToken과 달리 "로그인 상태 유지" 선택을 다시 묻지 않는다. (localStorage에 있으면 계속 localStorage, sessionStorage에 있으면 계속 sessionStorage)
export function replaceAccessToken(token: string) {
   for (const storage of storages()) {
      try {
         if (!storage.getItem(ACCESS_TOKEN_KEY)) continue;
         storage.setItem(ACCESS_TOKEN_KEY, token);
         return;
      } catch {
         // 쓰지 못했다면 옛 토큰이 남아 계속 읽히지 않게 지우고, 아래 비상용 변수에 둔다.
         try {
            storage.removeItem(ACCESS_TOKEN_KEY);
         } catch {
            // 지울 수도 없으면 어쩔 수 없다.
         }
      }
   }
   // 저장소에 토큰이 없었다면 비상용 변수에 있던 토큰이므로 그 자리에서 바꾼다.
   memoryToken = token;
}

// 토큰(JWT)의 sub(회원 ID). 읽을 수 없으면 null이다. 서명은 확인하지 않는다. (누구의 토큰인지 구분하는 용도일 뿐이다.)
function getTokenSubject(token: string): string | null {
   try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const json = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
      const sub = (JSON.parse(json) as { sub?: unknown }).sub;
      return typeof sub === 'string' ? sub : null;
   } catch {
      return null;
   }
}

// 두 토큰이 같은 회원의 것인지. 토큰은 재발급으로 문자열이 바뀌지만 회원은 그대로이므로, 문자열이 아니라 회원으로 비교한다.
// "요청을 보낼 때의 로그인"과 "응답이 왔을 때의 로그인"이 같은 계정인지 가릴 때 쓴다. (그 사이 로그아웃하거나 다른 계정으로 로그인하면 다르다.)
// 회원을 읽을 수 없는 토큰은 문자열이 같을 때만 같다고 본다.
export function isSameAccount(a: string | null, b: string | null): boolean {
   if (a === b) return true;
   if (!a || !b) return false;
   const subjectA = getTokenSubject(a);
   return subjectA !== null && subjectA === getTokenSubject(b);
}

export function saveAccessToken(token: string, remember: boolean) {
   // 예전 토큰이 다른 저장소에 남아 있으면 그쪽이 먼저 읽힐 수 있으므로 먼저 지운다.
   clearAccessToken();
   try {
      (remember ? window.localStorage : window.sessionStorage).setItem(ACCESS_TOKEN_KEY, token);
   } catch {
      // 저장소를 쓸 수 없어도 토큰을 버리면 로그인 직후부터 인증 헤더 없이 요청하게 되므로,
      // 이 페이지가 열려 있는 동안만이라도 쓸 수 있게 메모리에 둔다. (새로고침하면 풀린다.)
      memoryToken = token;
   }
}
