// 관리자 대시보드(서비스 이용 통계)의 숫자들.
export interface AdminSummary {
   baseDate: string; // 집계 기준일 'YYYY-MM-DD'
   totalMembers: number; // 전체 회원 수
   newMembersThisMonth: number; // 이번 달에 가입한 회원 수
   totalSites: number; // 저장된 전체 사이트(초안) 수
   newSitesThisMonth: number; // 이번 달에 저장된 사이트 수
   publishedSites: number; // 배포 중인 사이트 수
   newPublishedSitesThisMonth: number; // 이번 달에 배포된 사이트 수
}

export type AiUsageUnit = 'DAILY' | 'MONTHLY';

// 기간 하나(일별은 하루, 월별은 한 달)의 AI 사용 횟수.
export interface AiUsageItem {
   period: string; // 일별 'YYYY-MM-DD', 월별 'YYYY-MM'
   count: number;
   change: number | null; // 직전 기간 대비 증감. 월별의 이번 달처럼 비교할 수 없으면 null
   current: boolean; // 오늘(일별) 또는 아직 집계 중인 이번 달(월별)
}

// 한 화면에 보여 줄 기간(일별 30일, 월별 12개월)의 기록.
export interface AiUsagePage {
   unit: AiUsageUnit;
   periodStart: string;
   periodEnd: string;
   baseDate: string;
   hasPrevious: boolean;
   hasNext: boolean;
   empty: boolean; // 이 기간에 기록이 하나도 없다
   items: AiUsageItem[];
}
