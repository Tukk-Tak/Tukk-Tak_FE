import { ApiError, apiFetch } from '@/shared/lib/apiClient';
import type { MemberBusiness, MemberProfile } from '../types';
import { toAuthProvider } from './getMe';

// 내 정보 조회 응답(data) 중 회원 정보 화면이 쓰는 것. 선택 항목은 입력하지 않았으면 null이다.
interface MyProfileData {
   email?: unknown;
   loginType?: unknown;
   name?: unknown;
   nickname?: unknown;
   phone?: unknown;
   businessPhone?: unknown;
   address?: unknown;
   privacyAgreedAt?: unknown;
   aiUsageAgreed?: unknown;
   business?: unknown;
}

const text = (value: unknown): string | null =>
   typeof value === 'string' && value !== '' ? value : null;

// 사업자 인증 정보를 읽는다. 인증한 적이 없거나(null) 사업자번호를 읽을 수 없으면 null이다.
export function toMemberBusiness(value: unknown): MemberBusiness | null {
   if (typeof value !== 'object' || value === null) return null;
   const business = value as Record<string, unknown>;
   const businessNumber = text(business.businessNumber);
   if (!businessNumber) return null;
   return {
      businessNumber,
      openDate: text(business.openDate),
      ceoName: text(business.ceoName),
      verifiedAt: text(business.verifiedAt),
   };
}

// 회원 정보 조회 GET /members/me
// 세션 확인에 쓰는 것과 같은 API이지만, 이 화면은 이메일·전화번호·주소·동의 정보까지 필요해서 전체를 따로 받는다.
// 로그인 토큰이 없거나 만료되면 401이고, 그때는 apiClient가 로그아웃과 안내를 처리한다.
export async function getMyProfile(signal?: AbortSignal): Promise<MemberProfile> {
   const data = await apiFetch<MyProfileData | null>('/members/me', { signal });

   const email = text(data?.email);
   const name = text(data?.name);
   const nickname = text(data?.nickname);
   if (!data || !email || !name || !nickname) {
      throw new ApiError('UNKNOWN', '회원 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요');
   }

   return {
      email,
      authProvider: toAuthProvider(data.loginType),
      name,
      nickname,
      phone: text(data.phone) ?? '',
      businessPhone: text(data.businessPhone),
      address: text(data.address),
      privacyAgreedAt: text(data.privacyAgreedAt),
      aiUsageAgreed: data.aiUsageAgreed === true,
      business: toMemberBusiness(data.business),
   };
}
