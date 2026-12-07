import { useEffect, useRef, useState } from 'react';

// 요소가 화면에 한 번이라도 보였는지 알려 준다. 한 번 보인 뒤에는 true로 남는다.
// (스크롤할 때마다 다시 그리면 깜빡이고 사진을 다시 맞추게 된다.)
export function useInView<T extends Element>() {
   const ref = useRef<T>(null);
   const [inView, setInView] = useState(false);

   useEffect(() => {
      const element = ref.current;
      if (!element || inView) return;
      const observer = new IntersectionObserver((entries) => {
         if (entries.some((entry) => entry.isIntersecting)) setInView(true);
      });
      observer.observe(element);
      return () => observer.disconnect();
   }, [inView]);

   return { ref, inView };
}
