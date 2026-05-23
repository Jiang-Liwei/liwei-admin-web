import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemUserApi {
  export interface SystemUser {
    [key: string]: any;
    createTime?: number | string;
    updateTime?: number | string;
    deptId?: number | string;
    email?: string;
    id: string;
    phone?: string;
    nickname?: string;
    password?: string;
    realName?: string;
    remark?: string;
    roleIds?: Array<number | string>;
    roleNames?: string | string[];
    status: 0 | 1;
    username: string;
  }
}

async function getUserList(params: Recordable<any>) {
  return requestClient.get<Array<SystemUserApi.SystemUser>>(
    '/system/user/list',
    { params },
  );
}

async function getUserDetail(id: number | string) {
  return requestClient.get<SystemUserApi.SystemUser>(`system/user/${id}`);
}

async function createUser(data: Omit<SystemUserApi.SystemUser, 'id'>) {
  return requestClient.post('/system/user', data);
}

async function updateUser(
  id: number | string,
  data: Partial<Omit<SystemUserApi.SystemUser, 'id'>>,
) {
  return requestClient.put(`/system/user/${id}`, data);
}

async function updateUserStatus(id: number | string, status: 0 | 1) {
  return requestClient.put(`/system/user/${id}/status`, { status });
}

async function deleteUser(id: number | string | Array<number | string>) {
  if (Array.isArray(id)) {
    return requestClient.post('/system/user/batch-delete', { ids: id });
  }
  return requestClient.delete(`/system/user/${id}`);
}

export {
  createUser,
  deleteUser,
  getUserDetail,
  getUserList,
  updateUser,
  updateUserStatus,
};
