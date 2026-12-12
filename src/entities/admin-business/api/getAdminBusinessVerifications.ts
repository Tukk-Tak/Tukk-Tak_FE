import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type {
   BusinessVerification,
   BusinessVerificationPage,
   VerificationFailReason,
   VerificationStatus,
} from '../types';

const FAILED = '사업자 인증 내역을 불러오지 못했어요. 잠시 후 다시 시도해주세요';

const STATUSES: readonly VerificationStatus[] = ['APPROVED', 'REJECTED', 'ERROR'];
const FAIL_REASONS: readonly VerificationFailReason[] = ['MISMATCH', 'CLOSED', 'API_ERROR'];

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

// 아는 값이면 그대로, 아니면 null이다. 값 하나를 모른다고 목록 전체를 못 보여 주지는 않는다.
const oneOf = <T extends string>(values: readonly T[], value: unknown): T | null =>
   values.find((candidate) => candidate === value) ?? null;

const record = (value: unknown): Record<string, unknown> =>
   (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;

function toVerification(value: unknown): BusinessVerification {
   const item = record(value);
   if (typeof item.verificationId !== 'number') throw new ApiError('UNKNOWN', FAILED);
   return {
      id: item.verificationId,
      nickname: text(item.nickname),
      name: text(item.name),
      businessNumber: text(item.businessNumber),
      ceoName: text(item.ceoName),
      status: oneOf(STATUSES, item.status),
      failReason: oneOf(FAIL_REASONS, item.failReason),
      verifiedAt: text(item.verifiedAt),
   };
}

interface GetBusinessVerificationsParams {
   page: number; // 1부터
   size: number; // 1~50
   status: VerificationStatus | null; // null이면 전체
}

// 사업자 인증 내역 조회 GET /admin/business-verifications?page=0&size=10&status=
// page는 화면 기준(1부터)으로 받아 서버 기준(0부터)으로 바꿔 보낸다. 최신순으로 온다.
export async function getAdminBusinessVerifications({
   page,
   size,
   status,
}: GetBusinessVerificationsParams): Promise<BusinessVerificationPage> {
   const query = new URLSearchParams({ page: String(page - 1), size: String(size) });
   if (status) query.set('status', status);
   const data = await apiFetch<Record<string, unknown> | null>(
      `/admin/business-verifications?${query}`,
   );

   const { content, totalPages } = data ?? {};
   const { total, approved, rejected, error } = record(data?.counts);
   if (
      !Array.isArray(content) ||
      typeof totalPages !== 'number' ||
      typeof total !== 'number' ||
      typeof approved !== 'number' ||
      typeof rejected !== 'number' ||
      typeof error !== 'number'
   ) {
      throw new ApiError('UNKNOWN', FAILED);
   }
   return {
      items: content.map(toVerification),
      totalPages,
      counts: { total, approved, rejected, error },
   };
}
