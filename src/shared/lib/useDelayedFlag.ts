import { useEffect, useState } from 'react';

// active가 delayMs보다 오래 이어질 때만 true가 된다.
// 금방 끝나는 작업의 안내가 잠깐 나타났다 사라지며 화면이 깜빡이는 것을 막는다. (오래 걸릴 때만 안내한다.)
export function useDelayedFlag(active: boolean, delayMs: number): boolean {
   const [elapsed, setElapsed] = useState(false);

   useEffect(() => {
      if (!active) return;
      const timer = setTimeout(() => setElapsed(true), delayMs);
      return () => {
         clearTimeout(timer);
         setElapsed(false);
      };
   }, [active, delayMs]);

   return active && elapsed;
}
