import { createStore, useStore } from 'zustand';

// 북마크한 글의 전체 개수. 머리말 오른쪽의 "총 N개"와 본문 목록이 같은 값을 보려고 둔다.
// (머리말은 서버 렌더링되는 페이지에, 목록은 클라이언트 위젯에 있어서 컴포넌트 상태로는 나눌 수 없다.)
// 개수를 아직 모르는 동안(불러오는 중, 오류)에는 null이다.
const totalStore = createStore<{ total: number | null }>(() => ({ total: null }));

export const setBookmarkTotal = (total: number | null) => totalStore.setState({ total });

export function useBookmarkTotal(): number | null {
   return useStore(totalStore, (state) => state.total);
}
