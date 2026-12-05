'use client';

import { Component, type ReactNode } from 'react';

interface ThumbnailBoundaryProps {
   fallback: ReactNode;
   children: ReactNode;
}

// 한 사이트를 그리다 오류가 나도 목록 전체가 오류 화면으로 바뀌지 않게, 그 썸네일만 대체 화면으로 바꾼다.
// (렌더링 오류를 잡는 기능은 클래스 컴포넌트로만 만들 수 있다.)
export class ThumbnailBoundary extends Component<ThumbnailBoundaryProps, { failed: boolean }> {
   state = { failed: false };

   static getDerivedStateFromError() {
      return { failed: true };
   }

   render() {
      return this.state.failed ? this.props.fallback : this.props.children;
   }
}
