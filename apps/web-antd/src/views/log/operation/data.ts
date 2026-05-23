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
      fieldName: 'path',
      label: $t('system.log.path'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: $t('system.log.success'), value: 1 },
          { label: $t('system.log.fail'), value: 0 },
        ],
      },
      fieldName: 'status',
      label: $t('system.log.status'),
    },
    {
      component: 'RangePicker',
      componentProps: getDateTimeRangePickerProps(),
      fieldName: 'operationTime',
      label: $t('system.log.createTime'),
    },
  ];
}

export function useColumns(): VxeTableGridOptions<SystemLogApi.OperationLog>['columns'] {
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
      width: 140,
    },
    {
      field: 'method',
      title: $t('system.log.method'),
      width: 110,
    },
    {
      field: 'path',
      minWidth: 220,
      title: $t('system.log.path'),
    },
    {
      field: 'ip',
      title: $t('system.log.ip'),
      width: 150,
    },
    {
      field: 'operation_content',
      slots: { default: 'operationContent' },
      title: $t('system.log.operationContent'),
      width: 160,
    },
    {
      field: 'userAgent',
      minWidth: 340,
      title: $t('system.log.userAgent'),
    },
    {
      field: 'errorMessage',
      minWidth: 200,
      title: $t('system.log.errorMessage'),
    },
    {
      field: 'durationMs',
      title: $t('system.log.durationMs'),
      width: 120,
    },
    {
      cellRender: {
        name: 'CellTag',
        options: [
          { color: 'success', label: $t('system.log.success'), value: 1 },
          { color: 'error', label: $t('system.log.fail'), value: 0 },
        ],
      },
      field: 'status',
      title: $t('system.log.status'),
      width: 100,
    },
    {
      field: 'operation_time',
      formatter: ({ row }) =>
        formatDateTime(row.operationTime ?? row.operation_time ?? row.createTime),
      sortable: true,
      title: $t('system.log.createTime'),
      width: 200,
    },
  ];
}
