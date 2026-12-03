// 관리자 대시보드(서비스 이용 통계)의 숫자들.
export interface AdminSummary {
   asOf: string; // 집계 기준일 'YYYY-MM-DD'
   totalMembers: number; // 전체 회원 수
   newMembersThisMonth: number; // 이번 달에 가입한 회원 수
   totalDrafts: number; // 저장된 초안 수
   newDraftsThisMonth: number; // 이번 달에 저장된 초안 수
   totalSites: number; // 배포 중인 전체 사이트 수
   newSitesThisMonth: number; // 이번 달에 배포된 사이트 수
}

// 하루 동안의 AI 사용 횟수
export interface DailyUsage {
   date: string; // 'YYYY-MM-DD'
   count: number;
}

// 한 달 동안의 AI 사용 횟수. 오늘이 속한 달은 오늘까지의 횟수이다.
export interface MonthlyUsage {
   month: string; // 'YYYY-MM'
   count: number;
}
