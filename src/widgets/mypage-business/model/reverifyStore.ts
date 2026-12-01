import { createStore, useStore } from 'zustand';

// 사업자 정보를 수정하려고 "다시 인증하는 중"인지. 머리말의 상태 배지(미인증/인증 완료)와 본문이 같은 값을 보려고 둔다.
// (머리말은 서버 렌더링되는 페이지에, 본문은 클라이언트 위젯에 있어서 컴포넌트 상태로는 나눌 수 없다.)
// 서버의 인증은 새 인증에 성공할 때까지 그대로이므로 세션의 인증 여부는 건드리지 않는다. 화면 표시만 바꾼다.
const reverifyStore = createStore<{ reverifying: boolean }>(() => ({ reverifying: false }));

export const startReverify = () => reverifyStore.setState({ reverifying: true });
export const stopReverify = () => reverifyStore.setState({ reverifying: false });

export function useReverifying(): boolean {
   return useStore(reverifyStore, (state) => state.reverifying);
}
