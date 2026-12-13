import { getAdminDeployments } from '../api/getAdminDeployments';
import type { AdminDeploymentQuery } from '../types';
import { useDeploymentPage } from './useDeploymentPage';

export function useAdminDeployments(query: AdminDeploymentQuery) {
   return useDeploymentPage(getAdminDeployments, query);
}
