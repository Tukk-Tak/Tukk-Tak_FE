import type { AdminDeployment, AdminDeploymentQuery } from '../types';
import { fetchDeploymentPage, text } from './fetchDeploymentPage';

const FAILED = '배포 사이트 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요';

// 배포 사이트 목록 조회 GET /admin/deployments?page=0&size=10&keyword=
export function getAdminDeployments(query: AdminDeploymentQuery) {
   return fetchDeploymentPage<AdminDeployment>(
      '/admin/deployments',
      query,
      (id, raw) => ({
         id,
         nickname: text(raw.nickname),
         url: text(raw.url),
         grafanaUrl: text(raw.grafanaUrl),
         deployedAt: text(raw.deployedAt),
      }),
      FAILED,
   );
}
