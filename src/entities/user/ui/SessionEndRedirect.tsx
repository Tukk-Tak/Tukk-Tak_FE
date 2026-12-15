'use client';

import { useSessionEnd } from '../model/useSessionEnd';

// 로그인한 채로 보던 화면에서 로그인이 풀리면 메인으로 보낸다. (관리자 화면처럼 레이아웃에 한 번 두는 용도다. 화면은 그리지 않는다.)
// 처음부터 로그인하지 않은 사용자는 건드리지 않는다.
export function SessionEndRedirect() {
   useSessionEnd();
   return null;
}
