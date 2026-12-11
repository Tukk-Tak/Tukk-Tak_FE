import { useCallback, useEffect, useRef } from 'react';

// 시간이 걸리는 작업(사진 줄이기 등)의 결과를 반영해도 되는지 가려낸다.
// - 화면에서 사라지면(언마운트) 진행 중인 결과는 모두 버린다. 사라질 때의 값으로 최신 내용을 덮어쓰지 않게 하려는 것이다.
// - key를 주면 같은 key의 마지막 요청만 반영한다. (같은 칸에 사진을 연달아 고른 경우 등)
// - cancel(key)는 그 key의 진행 중인 요청을 버린다. (줄이는 사이에 사진을 지운 경우 등)
//
// 쓰는 법: const isLatest = begin('photo'); await work(); if (!isLatest()) return;
export function useLatestRequest() {
   const seqRef = useRef(0);
   const latestByKeyRef = useRef(new Map<string, number>());
   const mountedRef = useRef(false);

   useEffect(() => {
      mountedRef.current = true;
      return () => {
         mountedRef.current = false;
      };
   }, []);

   const begin = useCallback((key?: string) => {
      const id = ++seqRef.current;
      if (key !== undefined) latestByKeyRef.current.set(key, id);
      return () =>
         mountedRef.current && (key === undefined || latestByKeyRef.current.get(key) === id);
   }, []);

   const cancel = useCallback((key: string) => {
      latestByKeyRef.current.delete(key);
   }, []);

   return { begin, cancel };
}
