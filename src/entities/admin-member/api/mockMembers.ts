import type { PlanName } from '@/shared/config/plans';
import type { AdminMember, AdminMemberPage, BusinessStatus } from '../types';

// 닉네임, 이름, 가입 방식, 가입일, 플랜, 사업자 인증, 탈퇴 여부
type Seed = [
   string,
   string,
   AdminMember['authProvider'],
   string,
   PlanName,
   BusinessStatus,
   boolean?,
];

const SEEDS: Seed[] = [
   ['할매순대국', '김민준', 'LOCAL', '2026-08-03', 'BASIC', 'APPROVED', true],
   ['서울깍두기', '이서연', 'LOCAL', '2026-08-07', 'FREE', 'APPROVED', true],
   ['대박칼국수', '박지호', 'GOOGLE', '2026-08-12', 'FREE', 'APPROVED', true],
   ['진미손만두', '최하은', 'LOCAL', '2026-08-18', 'PREMIUM', 'APPROVED'],
   ['삼대곰탕', '정도윤', 'LOCAL', '2026-08-21', 'FREE', 'NONE'],
   ['옛날부대찌개', '강수아', 'LOCAL', '2026-08-28', 'BASIC', 'APPROVED'],
   ['청담한정식', '조예준', 'GOOGLE', '2026-09-02', 'PREMIUM', 'APPROVED'],
   ['시골밥상', '윤지우', 'LOCAL', '2026-09-08', 'FREE', 'NONE'],
   ['어머니손맛', '장시우', 'LOCAL', '2026-09-11', 'BASIC', 'APPROVED'],
   ['황금보쌈', '임서윤', 'LOCAL', '2026-09-15', 'FREE', 'REJECTED'],
   ['서촌비빔밥', '한주원', 'GOOGLE', '2026-09-18', 'FREE', 'REJECTED'],
   ['남도식당', '오다은', 'LOCAL', '2026-09-20', 'FREE', 'REJECTED'],
   ['별미감자탕', '서현우', 'LOCAL', '2026-09-27', 'FREE', 'ERROR'],
   ['맛있는분식', '신유나', 'LOCAL', '2026-10-04', 'BASIC', 'APPROVED'],
   ['카페오롯', '권지민', 'GOOGLE', '2026-10-09', 'PREMIUM', 'APPROVED'],
   ['동네빵집', '황태윤', 'LOCAL', '2026-10-15', 'FREE', 'NONE'],
   ['봄날꽃집', '안소율', 'LOCAL', '2026-10-22', 'BASIC', 'APPROVED'],
   ['모퉁이책방', '송건우', 'GOOGLE', '2026-11-01', 'FREE', 'NONE'],
   ['오늘네일', '전채원', 'LOCAL', '2026-11-09', 'PREMIUM', 'APPROVED'],
   ['한끼식당', '홍민서', 'LOCAL', '2026-11-18', 'BASIC', 'ERROR'],
   ['소담공방', '문하준', 'GOOGLE', '2026-11-26', 'FREE', 'NONE'],
];

const MEMBERS: AdminMember[] = SEEDS.map(
   ([nickname, name, authProvider, joinedAt, plan, businessStatus, withdrawn = false], index) => ({
      id: index + 1,
      nickname,
      name,
      email: `dummy${String(index + 2).padStart(2, '0')}@dummy.tukktak`,
      authProvider,
      joinedAt,
      plan,
      businessStatus,
      withdrawn,
   }),
);

interface GetAdminMembersParams {
   page: number; // 1부터
   size: number;
   keyword: string; // 닉네임/사업장명, 이름, 이메일에서 찾는다.
   mock?: string;
}

// TODO: 관리자 회원 목록 API가 정해지면 apiFetch 호출로 바꾼다. 지금은 UI 확인용 mock이다.
// mock 규칙: ?mock=empty 는 가입한 회원이 한 명도 없는 상태이다.
// 가입일이 늦은 회원부터 돌려준다.
export function getAdminMembers({
   page,
   size,
   keyword,
   mock,
}: GetAdminMembersParams): AdminMemberPage {
   const word = keyword.trim().toLowerCase();
   const matched = (mock === 'empty' ? [] : MEMBERS)
      .filter(({ nickname, name, email }) =>
         [nickname, name, email].some((value) => value.toLowerCase().includes(word)),
      )
      .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));

   return {
      items: matched.slice((page - 1) * size, page * size),
      totalCount: matched.length,
   };
}
