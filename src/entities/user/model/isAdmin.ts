import type { User } from '../types';

// 로그인 응답과 내 정보 조회가 주는 role 중 관리자를 가리키는 값.
// TODO: 백엔드에서 관리자 role 값을 확인해 맞춘다. (명세의 예시에는 BUSINESS만 있다.)
export const ADMIN_ROLE = 'ADMIN';

export function isAdmin(user: Pick<User, 'role'> | null | undefined): boolean {
   return user?.role === ADMIN_ROLE;
}
