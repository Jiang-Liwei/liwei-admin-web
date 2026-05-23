import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemDeptApi {
  export interface SystemDept {
    [key: string]: any;
    children?: SystemDept[];
    id: string;
    name: string;
    pid?: string | number;
    remark?: string;
    status: 0 | 1;
  }
}

async function getDeptList(params?: Recordable<any>) {
  return requestClient.get<Array<SystemDeptApi.SystemDept>>(
    '/system/dept/list',
    {
      params,
    },
  );
}

async function createDept(
  data: Omit<SystemDeptApi.SystemDept, 'children' | 'id'>,
) {
  return requestClient.post('/system/dept', data);
}

async function updateDept(
  id: string,
  data: Partial<Omit<SystemDeptApi.SystemDept, 'children' | 'id'>>,
) {
  return requestClient.put(`/system/dept/${id}`, data);
}

async function updateDeptStatus(id: string, status: 0 | 1) {
  return requestClient.put(`/system/dept/${id}/status`, { status });
}

async function deleteDept(id: string | string[]) {
  if (Array.isArray(id)) {
    return requestClient.post('/system/dept/batch-delete', { ids: id });
  }
  return requestClient.delete(`/system/dept/${id}`);
}

export { createDept, deleteDept, getDeptList, updateDept, updateDeptStatus };
