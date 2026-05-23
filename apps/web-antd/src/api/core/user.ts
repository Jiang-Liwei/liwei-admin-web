import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

export interface UpdatePasswordParams {
  newPassword: string;
  oldPassword: string;
}

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return requestClient.get<UserInfo>('/user/info');
}

/**
 * 更新用户信息
 */
export async function updateUserInfoApi(data: Partial<UserInfo>) {
  return requestClient.put('/user/info', data);
}

/**
 * 修改密码
 */
export async function updatePasswordApi(data: UpdatePasswordParams) {
  return requestClient.put('/user/password', data);
}
