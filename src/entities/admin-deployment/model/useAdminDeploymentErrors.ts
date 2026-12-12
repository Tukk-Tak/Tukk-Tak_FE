import { getAdminDeploymentErrors } from '../api/getAdminDeploymentErrors';
import type { AdminDeploymentQuery } from '../types';
import { useDeploymentPage } from './useDeploymentPage';

export function useAdminDeploymentErrors(query: AdminDeploymentQuery) {
   return useDeploymentPage(getAdminDeploymentErrors, query);
}
