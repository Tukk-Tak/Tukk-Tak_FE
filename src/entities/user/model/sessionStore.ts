import { createStore } from 'zustand';
import { setUnauthorizedHandler } from '@/shared/lib/apiClient';
import {
   ACCESS_TOKEN_KEY,
   clearAccessToken,
   getAccessToken,
   isSameAccount,
} from '@/shared/lib/authToken';
import { getMe } from '../api/getMe';
import { logout } from '../api/logout';
import { clearMockSession, MOCK_SESSION_KEY, updateMockSession } from '../api/mockSession';
import type { User } from '../types';

// 로그인 상태. loading은 아직 세션을 확인하기 전이다. (서버 렌더링과 첫 렌더링은 항상 loading)
// expired는 로그인 시간이 지나(토큰 만료) 자동으로 로그아웃된 직후에만 true이고, 안내를 한 번 띄운 뒤 꺼진다.
export type SessionState =
   | { status: 'loading'; user: null; expired?: undefined }
   | { status: 'ready'; user: User | null; expired?: boolean };

const LOADING: SessionState = { status: 'loading', user: null };

// 로그인 상태 저장소. 값만 담고, 바꾸는 동작(signIn 등)은 아래 함수로 둔다. (useSession이 돌려주는 모양을 그대로 유지하려는 것이다.)
// 에디터처럼 화면마다 저장소를 새로 만들지 않고 하나를 공유한다. 서버에서는 항상 LOADING으로 시작하고,
// 사용자 값은 브라우저에서만(세션 확인, 로그인) 채워지므로 서버 렌더링 중에 사용자끼리 값이 섞이지 않는다.
export const sessionStore = createStore<SessionState>(() => LOADING);

// 로그아웃한 뒤 로그인 화면 대신 보낼 곳. (회원 탈퇴 뒤 메인으로 보내는 경우처럼)
// 로그인한 사용자만 보는 화면(useMemberOnly)이 로그인 상태가 풀린 것을 보고 이동하므로, 이동할 곳을 거기서 한 번만 꺼내 쓴다.
let redirectAfterSignOut: string | null = null;

// 상태를 통째로 바꾼다. (두 번째 인자 true: 합치지 않고 교체한다. 그래야 expired처럼 없어진 값이 남지 않는다.)
function setSession(next: SessionState) {
   // 로그인 상태가 되면 로그아웃 때 정해 둔 이동 경로(아직 쓰이지 않은 것)는 더 이상 맞지 않으므로 비운다.
   if (next.user) redirectAfterSignOut = null;
   sessionStore.setState(next, true);
}

// 서버가 로그인 토큰을 거절(401: 만료·무효)하면 이 브라우저의 로그인 상태를 정리한다.
// 상태가 비면 로그인이 필요한 화면은 useMemberOnly가 로그인으로 보내고, 헤더는 비로그인 모습으로 바뀐다.
// 토큰을 들고 있었다는 것은 로그인해 있었다는 뜻이므로, 사용자가 이유를 알 수 있게 만료 안내를 켠다.
// 401을 받은 요청의 토큰이 지금 저장된 토큰과 다르면, 그 사이에 로그아웃했거나 새로 로그인한 것이므로 무시한다.
// (직접 로그아웃한 직후 진행 중이던 요청의 401로 "시간이 지나 로그아웃됐어요" 안내가 뜨거나, 새 로그인이 지워지는 것을 막는다.)
setUnauthorizedHandler((sentToken) => {
   if (getAccessToken() !== sentToken) return;
   clearAccessToken();
   clearMockSession();
   setSession({ status: 'ready', user: null, expired: true });
});

// 만료 안내를 띄울 차례인지 확인하고, 띄울 차례였다면 안내를 끈다. (true면 호출한 쪽이 안내를 한 번 띄운다.)
// 현재 상태를 직접 보고 끄기 때문에, 개발 모드의 이중 실행이나 요청 여러 개가 동시에 401을 받아도 안내는 한 번만 나온다.
export function consumeExpiredNotice(): boolean {
   const current = sessionStore.getState();
   if (!current.expired) return false;
   setSession({ status: 'ready', user: current.user });
   return true;
}

// updateUser로 사용자 정보가 바뀔 때마다 올린다. 조회하는 동안 값이 바뀌었다면 그 조회 결과는 옛 값이다.
let userVersion = 0;

async function refresh() {
   lastCheckedAt = Date.now();
   const tokenAtStart = getAccessToken();
   const userVersionAtStart = userVersion;

   let user: User | null;
   try {
      user = await getMe();
   } catch {
      user = null;
   }

   // 조회하는 동안 토큰이 바뀌었다면 이 결과가 지금 상태에 맞는지 따져 본다.
   // - 새 토큰이 저장됐다면(그 사이에 새로 로그인): 옛 토큰의 결과이므로 버린다.
   // - 토큰이 지워졌는데 사용자를 받았다면(그 사이에 로그아웃): 반영하면 방금 로그아웃했는데 다시 로그인된 것처럼 보이므로 버린다.
   // - 토큰이 지워졌고 사용자도 없다면(조회 중 401·404로 정리됨): 비로그인 상태를 반영해야 하므로 버리지 않는다.
   const tokenNow = getAccessToken();
   // (토큰 문자열은 재발급으로 바뀌므로, 같은 회원의 토큰이면 바뀌지 않은 것으로 본다.)
   if (!isSameAccount(tokenNow, tokenAtStart) && (tokenNow !== null || user)) return;

   // 조회하는 동안 updateUser로 사용자 정보가 바뀌었다면 이 결과는 옛 값이므로 버린다.
   if (userVersionAtStart !== userVersion) return;

   // 조회 중에 401로 만료 처리가 됐다면(토큰 정리와 함께 expired가 켜진 상태) 그 안내 표시를 지우지 않는다.
   setSession(
      user
         ? { status: 'ready', user }
         : { status: 'ready', user: null, expired: sessionStore.getState().expired },
   );
}

// 다른 탭에서 로그인하거나 로그아웃하면 저장소가 바뀌므로 세션을 다시 확인한다.
// 토큰이 바뀌는 경우(로그인·로그아웃)와 구글 mock 로그인처럼 사용자 정보만 바뀌는 경우를 모두 본다.
function handleStorage(event: StorageEvent) {
   if (event.key === ACCESS_TOKEN_KEY || event.key === MOCK_SESSION_KEY || event.key === null) {
      void refresh();
   }
}

// 탭으로 돌아왔을 때 로그인 상태를 다시 확인한다. 오래 다른 탭에 있는 동안 로그인 시간이 지났어도 돌아온 즉시 알 수 있다.
// 로그인해 있는 경우에만 확인하고, 탭을 자주 오가도 서버에 요청이 몰리지 않게 일정 시간 안에는 다시 확인하지 않는다.
// (확인 중 네트워크가 끊겨도 getMe가 로그인을 유지하므로, 잠깐 끊긴 것만으로 로그아웃되지 않는다.)
const RECHECK_MIN_INTERVAL_MS = 30_000;
let lastCheckedAt = 0;

function handleVisibilityChange() {
   if (document.visibilityState !== 'visible') return;
   if (!sessionStore.getState().user) return;
   if (Date.now() - lastCheckedAt < RECHECK_MIN_INTERVAL_MS) return;
   void refresh();
}

let started = false;

// 세션 확인을 시작한다. 처음 한 번만 실행되므로 여러 곳에서(개발 모드의 이중 실행 포함) 불러도 안전하다.
// useSession이 처음 쓰이는 시점에 부른다. (브라우저에서만 불리므로 window를 바로 써도 된다.)
export function startSession() {
   if (started) return;
   started = true;
   window.addEventListener('storage', handleStorage);
   document.addEventListener('visibilitychange', handleVisibilityChange);
   void refresh();
}

// 로그인 요청이 성공했을 때 호출한다. 헤더 등 세션을 보는 모든 곳이 바로 바뀐다.
export function signIn(user: User) {
   setSession({ status: 'ready', user });
}

// 로그인한 사용자의 정보 일부가 바뀌었을 때(닉네임 수정 등) 세션의 사용자 정보에 반영한다. 헤더·사이드바가 바로 새 값을 보여 준다.
// 로그인 상태가 아니면 아무것도 하지 않는다. 마지막으로 확인한 사용자 정보(캐시)도 함께 맞춘다.
export function updateUser(patch: Partial<User>) {
   const { user } = sessionStore.getState();
   if (!user) return;

   const next = { ...user, ...patch };
   updateMockSession(next);
   userVersion += 1;
   setSession({ status: 'ready', user: next });
}

export function takeRedirectAfterSignOut(): string | null {
   const path = redirectAfterSignOut;
   redirectAfterSignOut = null;
   return path;
}

// 로그아웃. 이 브라우저의 토큰·세션 정리와 화면 상태 변경을 바로 끝내고, 서버에는 그 뒤에 알린다. (서버 응답을 기다리지 않는다.)
// redirectTo를 주면, 로그인한 사용자만 보는 화면에서 로그인 화면 대신 그 경로로 이동한다.
export async function signOut({ redirectTo }: { redirectTo?: string } = {}) {
   redirectAfterSignOut = redirectTo ?? null;
   logout();
   setSession({ status: 'ready', user: null });
}
