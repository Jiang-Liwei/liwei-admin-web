import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemLogApi {
  export interface LoginLog {
    [key: string]: any;
    id: number | string;
    ip?: string;
    loginTime?: number | string;
    message?: string;
    status?: 0 | 1;
    userId?: number | string;
    userAgent?: string;
    username?: string;
  }

  export interface OperationLog {
    [key: string]: any;
    createTime?: number | string;
    durationMs?: number | string;
    errorMessage?: string;
    id: number | string;
    ip?: string;
    method?: string;
    operation?: string;
    operationContent?: any;
    operationTime?: number | string;
    operation_content?: any;
    operation_time?: number | string;
    path?: string;
    status?: 0 | 1;
    userAgent?: string;
    userId?: number | string;
    username?: string;
  }
}

async function getLoginLogList(params?: Recordable<any>) {
  return requestClient.get<Array<SystemLogApi.LoginLog>>('/system/log/login/list', {
    params,
  });
}

async function getOperationLogList(params?: Recordable<any>) {
  return requestClient.get<Array<SystemLogApi.OperationLog>>(
    '/system/log/operation/list',
    {
      params,
    },
  );
}

export { getLoginLogList, getOperationLogList };
