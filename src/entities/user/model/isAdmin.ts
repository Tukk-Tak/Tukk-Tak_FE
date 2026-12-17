import type { User } from '../types';

// 로그인 응답과 내 정보 조회가 주는 role 중 관리자를 가리키는 값.
// 관리자 role 값은 백엔드에 확인했다. (일반 회원은 BUSINESS)
export const ADMIN_ROLE = 'ADMIN';

export function isAdmin(user: Pick<User, 'role'> | null | undefined): boolean {
   return user?.role === ADMIN_ROLE;
}
