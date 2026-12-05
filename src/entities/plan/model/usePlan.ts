import { useEffect, useSyncExternalStore } from 'react';
import { useSession } from '@/entities/user/model/useSession';
import { FREE_PLAN } from '../types';
import {
   ensurePlan,
   getServerSnapshot,
   getSnapshot,
   LOADING,
   resetPlan,
   subscribe,
   type PlanState,
} from './planStore';

const GUEST: PlanState = { status: 'ready', plan: FREE_PLAN };

// 현재 이용 중인 플랜. status가 'loading'인 동안에는 아직 모른다. 로그인하지 않았으면 FREE이다.
export function usePlan(): PlanState {
   const session = useSession();
   const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
   // 계정을 구분하는 값. (닉네임은 계정마다 다르다.)
   const account = session.user?.nickname ?? null;
   const signedOut = session.status === 'ready' && account === null;

   useEffect(() => {
      if (account !== null) ensurePlan(account);
      else if (signedOut) resetPlan();
   }, [account, signedOut]);

   if (signedOut) return GUEST;
   if (account === null || snapshot.account !== account) return LOADING;
   return snapshot.state;
}
