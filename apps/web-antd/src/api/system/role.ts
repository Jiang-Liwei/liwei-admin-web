import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemRoleApi {
  export interface SystemRole {
    [key: string]: any;
    id: string;
    name: string;
    permissions: string[];
    remark?: string;
    status: 0 | 1;
  }
}

async function getRoleList(params?: Recordable<any>) {
  return requestClient.get<Array<SystemRoleApi.SystemRole>>(
    '/system/role/list',
    { params },
  );
}

async function createRole(data: Omit<SystemRoleApi.SystemRole, 'id'>) {
  return requestClient.post('/system/role', data);
}

async function updateRole(
  id: string,
  data: Partial<Omit<SystemRoleApi.SystemRole, 'id'>>,
) {
  return requestClient.put(`/system/role/${id}`, data);
}

async function updateRoleStatus(id: string, status: 0 | 1) {
  return requestClient.put(`/system/role/${id}/status`, { status });
}

async function deleteRole(id: string | string[]) {
  if (Array.isArray(id)) {
    return requestClient.post('/system/role/batch-delete', { ids: id });
  }
  return requestClient.delete(`/system/role/${id}`);
}

export { createRole, deleteRole, getRoleList, updateRole, updateRoleStatus };
