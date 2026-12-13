import { useState } from 'react';

export const PAGE_SIZE = 8;
export const KEYWORD_MAX = 50; // 서버가 받는 검색어 길이

// 두 배포 목록이 함께 쓰는 검색어와 페이지 상태
export function useDeploymentSearch() {
   const [draft, setDraft] = useState(''); // 입력 중인 글자
   const [keyword, setKeyword] = useState(''); // 지금 적용된 검색어
   const [page, setPage] = useState(1);

   const search = (next: string) => {
      setKeyword(next);
      setPage(1);
   };

   return { draft, setDraft, keyword, search, page, setPage };
}

export type DeploymentSearch = ReturnType<typeof useDeploymentSearch>;
