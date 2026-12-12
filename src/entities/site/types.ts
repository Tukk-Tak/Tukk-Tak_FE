import type { Section } from '@/entities/block';

// 사이트 테마. 키는 모두 선택이고, 빠진 값은 DEFAULT_THEME으로 채운다.
// 색 6개(bg, text, textMuted, border, surface, primary), 둥글기(radius), 글꼴(font) 8개가 사이트 디자인 값의 전부이다.
// primary 위에 올리는 글자색처럼 다른 값에서 계산할 수 있는 값은 저장하지 않는다.
export interface ThemeConfig {
   bg?: string;
   text?: string;
   textMuted?: string;
   border?: string;
   surface?: string; // 카드처럼 배경 위에 올라가는 면의 색
   primary?: string;
   radius?: string; // 이미지와 카드의 모서리 둥글기. "6px"처럼 숫자와 px로 쓴다. (편집 화면에서는 0~24px)
   font?: string; // 사이트 전체 글꼴의 id. 목록은 SITE_FONTS 에 있고, 모르는 값이면 기본 글꼴을 쓴다.
}

// 한 줄. 블록 1개(전체 폭) 또는 2개(50:50)
export interface Row {
   id: string;
   sections: [Section] | [Section, Section];
}

export interface SiteContent {
   theme: ThemeConfig;
   rows: Row[];
}

// 사이트의 배포 상태. DRAFT는 배포 전, PUBLISHED는 배포된 상태이다.
export type SiteStatus = 'DRAFT' | 'PUBLISHED';

// 내 사이트 목록의 저장된 사이트 하나
export interface SiteSummary {
   siteId: number;
   title: string;
   siteStatus: SiteStatus;
   lastSavedAt: string;
   url: string | null; // 배포한 주소. 배포하지 않았으면 null이다.
   slug: string | null; // 배포할 때 정한 링크명. 배포한 적이 없으면 null이다.
   // 자동 삭제까지 남은 일수. 배포하지 않은 사이트만 있고(처음 저장한 날부터 180일, 다시 저장해도 그대로이다), 배포한 사이트는 null이다.
   remainingDays: number | null;
   content: SiteContent | null; // 썸네일을 그릴 내용. 받은 값으로 그릴 수 없으면 null이다.
}

// 만들어졌지만 아직 저장하지 않은 AI 초안. 목록에는 번호, 만든 시각, 자동 삭제까지 남은 일수(7일에서 시작)만 온다.
export interface AiDraftSummary {
   draftId: number;
   createdAt: string;
   remainingDays: number | null;
}

// 내 사이트 목록. limit 값은 구독 플랜에 따라 다르다.
export interface SiteList {
   savedCount: number;
   savedLimit: number;
   publishedCount: number;
   publishedLimit: number;
   sites: SiteSummary[];
   aiDrafts: AiDraftSummary[];
}

// 저장된 사이트 하나
export interface SiteDetail {
   siteId: number;
   siteStatus: SiteStatus;
   lastSavedAt: string;
   hasUnpublishedChanges: boolean; // 배포한 사이트에 아직 반영하지 않은 저장 내용이 있는지
   content: SiteContent;
}
