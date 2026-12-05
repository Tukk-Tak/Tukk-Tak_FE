import { createStore, useStore } from 'zustand';
import type { SiteList } from '@/entities/site';

export type SiteQuotaCounts = Pick<
   SiteList,
   'savedCount' | 'savedLimit' | 'publishedCount' | 'publishedLimit'
>;

// 머리말의 "저장 N / M개"와 본문 목록이 같은 값을 보려고 둔다.
// (머리말은 서버 렌더링되는 페이지에, 목록은 클라이언트 위젯에 있어서 컴포넌트 상태로는 나눌 수 없다.)
// 개수를 아직 모르는 동안(불러오는 중, 오류)에는 null이다.
const quotaStore = createStore<{ quota: SiteQuotaCounts | null }>(() => ({ quota: null }));

export const setSiteQuota = (quota: SiteQuotaCounts | null) => quotaStore.setState({ quota });

export function useSiteQuota(): SiteQuotaCounts | null {
   return useStore(quotaStore, (state) => state.quota);
}
