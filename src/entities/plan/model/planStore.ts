import { getTodayKst, toIsoDate } from '@/shared/lib/date';
import { getMyPlan } from '../api/getMyPlan';
import { FREE_PLAN, type CurrentPlan } from '../types';

// 현재 플랜. loading은 아직 확인하기 전이다. (서버 렌더링과 첫 렌더링은 항상 loading)
export type PlanState = { status: 'loading'; plan: null } | { status: 'ready'; plan: CurrentPlan };

export const LOADING: PlanState = { status: 'loading', plan: null };

// 어느 계정의 플랜인지 함께 담는다. 계정이 바뀐 직후에 이전 계정의 플랜이 보이지 않게 하려는 것이다.
export interface PlanSnapshot {
   account: string | null;
   state: PlanState;
}

const EMPTY: PlanSnapshot = { account: null, state: LOADING };

let snapshot: PlanSnapshot = EMPTY;
// 요청마다 올라가는 번호. 오래된 요청의 응답이 늦게 도착해도 무시한다.
let latest = 0;
const listeners = new Set<() => void>();

function setSnapshot(next: PlanSnapshot) {
   snapshot = next;
   listeners.forEach((listener) => listener());
}

// 마지막으로 시작한 조회의 응답을 기다리는 중인지, 그리고 마지막 조회가 실패했는지
let fetching = false;
let failed = false;

// 이용 기간이 지난 플랜인지 (만료일 당일까지는 이용할 수 있다.)
function isExpired({ expiresAt }: CurrentPlan): boolean {
   return expiresAt !== null && expiresAt < toIsoDate(getTodayKst());
}

async function fetchPlan(account: string) {
   const request = ++latest;
   fetching = true;
   let plan: CurrentPlan;
   let succeeded = true;
   try {
      plan = await getMyPlan();
   } catch {
      succeeded = false;
      // 조회에 실패하면 실제 플랜을 알 수 없으므로, 유료 기능이 새지 않도록 가장 제한적인 FREE로 본다. (컨벤션 7번 Fail-safe)
      // 이미 확인한 플랜의 이용 기간이 남아 있으면 그대로 둔다. (잠깐의 실패로 결제한 사람이 FREE로 보이지 않게)
      // TODO: 실패해서 FREE로 본 경우 "플랜 정보를 불러오지 못해 일시적으로 기본 플랜 제한이 적용돼요" 안내를 함께 보여준다.
      const known = snapshot.state.status === 'ready' ? snapshot.state.plan : null;
      plan = known && !isExpired(known) ? known : FREE_PLAN;
   }
   if (request !== latest) return;
   fetching = false;
   failed = !succeeded;
   setSnapshot({ account, state: { status: 'ready', plan } });
}

// 이 계정의 플랜을 보려는 곳이 생기면 부른다. 같은 계정을 이미 확인했거나 확인하는 중이면 다시 묻지 않는다.
// 다만 지난번 조회가 실패했거나 확인해 둔 이용 기간이 지났으면 다시 묻는다. (그동안은 보던 값을 둔다.)
let requestedAccount: string | null = null;

export function ensurePlan(account: string) {
   if (requestedAccount === account) {
      const { state } = snapshot;
      const outdated = failed || (state.status === 'ready' && isExpired(state.plan));
      if (!fetching && outdated) void fetchPlan(account);
      return;
   }
   requestedAccount = account;
   setSnapshot({ account, state: LOADING });
   void fetchPlan(account);
}

// 로그아웃하면 비운다. 다시 로그인하면 새로 확인한다.
export function resetPlan() {
   if (requestedAccount === null) return;
   requestedAccount = null;
   latest += 1;
   fetching = false;
   failed = false;
   setSnapshot(EMPTY);
}

// 결제가 끝났거나 구독이 바뀌었을 수 있을 때 다시 확인한다. 확인하는 동안에는 보던 플랜을 그대로 둔다.
// 아직 아무도 플랜을 보지 않았다면 할 일이 없다. (보는 곳이 생길 때 새로 확인한다.)
export async function refreshPlan(): Promise<void> {
   if (requestedAccount !== null) await fetchPlan(requestedAccount);
}

export function subscribe(listener: () => void) {
   listeners.add(listener);
   return () => {
      listeners.delete(listener);
   };
}

export const getSnapshot = () => snapshot;
export const getServerSnapshot = () => EMPTY;
