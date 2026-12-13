'use client';

import { useAdminDeploymentErrors } from '@/entities/admin-deployment';
import { PAGE_SIZE, useDeploymentSearch } from '../model/useDeploymentSearch';
import { DeploymentErrorCardList } from './DeploymentCardList';
import { DeploymentListFrame } from './DeploymentListFrame';
import { DeploymentErrorTable } from './DeploymentTable';

// 배포 오류 목록. 표와 카드는 영역 폭 768px에서 바꾼다.
export function DeploymentErrorList() {
   const search = useDeploymentSearch();
   const list = useAdminDeploymentErrors({
      page: search.page,
      size: PAGE_SIZE,
      keyword: search.keyword,
   });

   return (
      <DeploymentListFrame
         title="배포 오류"
         description="배포에 실패한 내역이에요"
         emptyText="배포에 실패한 내역이 없어요"
         search={search}
         list={list}
      >
         {(errors) => (
            <>
               <div className="hidden @3xl:block">
                  <DeploymentErrorTable errors={errors} />
               </div>
               <div className="@3xl:hidden">
                  <DeploymentErrorCardList errors={errors} />
               </div>
            </>
         )}
      </DeploymentListFrame>
   );
}
