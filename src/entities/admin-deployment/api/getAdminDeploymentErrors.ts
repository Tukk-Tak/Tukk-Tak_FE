import type { AdminDeploymentError, AdminDeploymentQuery } from '../types';
import { fetchDeploymentPage, text } from './fetchDeploymentPage';

const FAILED = '배포 오류 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요';

// 배포 오류 목록 조회 GET /admin/deployments/errors?page=0&size=10&keyword=
export function getAdminDeploymentErrors(query: AdminDeploymentQuery) {
   return fetchDeploymentPage<AdminDeploymentError>(
      '/admin/deployments/errors',
      query,
      (id, raw) => ({
         id,
         nickname: text(raw.nickname),
         url: text(raw.url),
         grafanaUrl: text(raw.grafanaUrl),
         failReason: text(raw.failReason),
         failedAt: text(raw.failedAt),
      }),
      FAILED,
   );
}
