'use client';

import { useSiteQuota } from '../model/siteQuotaStore';

// 머리말 제목 옆의 저장·배포 개수. 목록을 불러오기 전에는 보여 주지 않는다.
export function SiteQuota() {
   const quota = useSiteQuota();
   if (!quota) return null;

   return (
      <p className="text-sm text-black/40">
         저장 {quota.savedCount} / {quota.savedLimit}개 · 배포 {quota.publishedCount} /{' '}
         {quota.publishedLimit}개
      </p>
   );
}
