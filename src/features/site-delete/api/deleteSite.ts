import { apiFetch } from '@/shared/lib/apiClient';

// 사이트 삭제 DELETE /site/{siteId}. 서버에서 바로 지워져 복구할 수 없고, 배포한 사이트면 서버도 함께 내려간다.
export async function deleteSite(siteId: number): Promise<void> {
   await apiFetch<null>(`/site/${siteId}`, { method: 'DELETE' });
}
