'use client';

import { useAdminDeployments } from '@/entities/admin-deployment';
import { PAGE_SIZE, useDeploymentSearch } from '../model/useDeploymentSearch';
import { DeploymentCardList } from './DeploymentCardList';
import { DeploymentListFrame } from './DeploymentListFrame';
import { DeploymentTable } from './DeploymentTable';

// 배포 사이트 목록. 표와 카드는 영역 폭 768px에서 바꾼다.
export function DeploymentList() {
   const search = useDeploymentSearch();
   const list = useAdminDeployments({
      page: search.page,
      size: PAGE_SIZE,
      keyword: search.keyword,
   });

   return (
      <DeploymentListFrame
         title="배포 사이트"
         description="현재 배포된 사이트 목록이에요"
         emptyText="아직 배포된 사이트가 없어요"
         search={search}
         list={list}
      >
         {(sites) => (
            <>
               <div className="hidden @3xl:block">
                  <DeploymentTable sites={sites} />
               </div>
               <div className="@3xl:hidden">
                  <DeploymentCardList sites={sites} />
               </div>
            </>
         )}
      </DeploymentListFrame>
   );
}
