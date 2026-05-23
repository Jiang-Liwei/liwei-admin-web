import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemLogApi } from '#/api/system/log';

import { formatDateTime } from '@vben/utils';

import { $t } from '#/locales';
import { getDateTimeRangePickerProps } from '#/utils/date-time-range';

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'username',
      label: $t('system.log.username'),
    },
    {
      component: 'Input',
      fieldName: 'ip',
      label: $t('system.log.ip'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: $t('system.log.loginSuccess'), value: 1 },
          { label: $t('system.log.loginFail'), value: 0 },
        ],
      },
      fieldName: 'status',
      label: $t('system.log.status'),
    },
    {
      component: 'RangePicker',
      componentProps: getDateTimeRangePickerProps(),
      fieldName: 'loginTime',
      label: $t('system.log.loginTime'),
    },
  ];
}

export function useColumns(): VxeTableGridOptions<SystemLogApi.LoginLog>['columns'] {
  return [
    {
      field: 'userId',
      sortable: true,
      title: $t('system.log.userId'),
      width: 120,
    },
    {
      field: 'username',
      title: $t('system.log.username'),
      width: 160,
    },
    {
      field: 'ip',
      title: $t('system.log.ip'),
      width: 160,
    },
    {
      cellRender: {
        name: 'CellTag',
        options: [
          { color: 'success', label: $t('system.log.loginSuccess'), value: 1 },
          { color: 'error', label: $t('system.log.loginFail'), value: 0 },
        ],
      },
      field: 'status',
      title: $t('system.log.status'),
      width: 120,
    },
    {
      field: 'userAgent',
      minWidth: 360,
      title: $t('system.log.userAgent'),
    },
    {
      field: 'message',
      minWidth: 220,
      title: $t('system.log.message'),
    },
    {
      field: 'loginTime',
      formatter: ({ row }) => formatDateTime(row.loginTime),
      sortable: true,
      title: $t('system.log.loginTime'),
      width: 200,
    },
  ];
}
