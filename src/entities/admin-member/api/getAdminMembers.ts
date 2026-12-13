import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { PlanName } from '@/shared/config/plans';
import type { AdminMember, AdminMemberPage, BusinessStatus } from '../types';

const FAILED = '회원 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요';

const PLAN_NAMES: readonly PlanName[] = ['FREE', 'BASIC', 'PREMIUM'];
// TODO: 명세에 값 목록이 없어 화면 기준으로 가정했다. 실제 응답을 확인해 맞춘다.
const BUSINESS_STATUSES: readonly BusinessStatus[] = ['NONE', 'APPROVED', 'REJECTED', 'ERROR'];

interface AdminMembersData {
   content?: unknown;
   totalElements?: unknown;
   totalPages?: unknown;
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

// 아는 값이면 그대로, 아니면 null이다. 값 하나를 모른다고 목록 전체를 못 보여 주지는 않는다.
const oneOf = <T extends string>(values: readonly T[], value: unknown): T | null =>
   values.find((candidate) => candidate === value) ?? null;

function toMember(value: unknown): AdminMember {
   const item = (typeof value === 'object' && value !== null ? value : {}) as Record<
      string,
      unknown
   >;
   if (typeof item.memberId !== 'number') throw new ApiError('UNKNOWN', FAILED);
   return {
      id: item.memberId,
      nickname: text(item.nickname),
      name: text(item.name),
      email: text(item.email),
      authProvider: oneOf(['LOCAL', 'GOOGLE'] as const, item.loginType),
      joinedAt: text(item.createdAt).slice(0, 10), // '2026-12-02T14:20:31' → 날짜만
      plan: oneOf(PLAN_NAMES, item.planName),
      withdrawn: item.status === 'WITHDRAWN',
      businessStatus: oneOf(BUSINESS_STATUSES, item.businessStatus),
   };
}

interface GetAdminMembersParams {
   page: number; // 1부터
   size: number;
   keyword: string; // 닉네임(사업장명), 이름, 이메일에서 찾는다. (50자 이하)
}

// 관리자 회원 목록 조회 GET /admin/members?page=0&size=10&keyword=
// page는 화면 기준(1부터)으로 받아 서버 기준(0부터)으로 바꿔 보낸다.
export async function getAdminMembers({
   page,
   size,
   keyword,
}: GetAdminMembersParams): Promise<AdminMemberPage> {
   const query = new URLSearchParams({ page: String(page - 1), size: String(size) });
   if (keyword) query.set('keyword', keyword);
   const data = await apiFetch<AdminMembersData | null>(`/admin/members?${query}`);

   const { content, totalElements, totalPages } = data ?? {};
   if (
      !Array.isArray(content) ||
      typeof totalElements !== 'number' ||
      typeof totalPages !== 'number'
   ) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return { items: content.map(toMember), totalCount: totalElements, totalPages };
}
