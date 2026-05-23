import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemUserApi } from '#/api/system/user';

import { formatDateTime } from '@vben/utils';

import { z } from '#/adapter/form';
import { $t } from '#/locales';
import { getDateTimeRangePickerProps } from '#/utils/date-time-range';

interface UserFilterSchemaOptions {
  canQueryDept?: boolean;
  canQueryRole?: boolean;
  getDeptOptions?: () => Array<{ label: string; value: number | string }>;
  getRoleOptions?: () => Array<{ label: string; value: number | string }>;
}

export function useGridFormSchema(
  options: UserFilterSchemaOptions = {},
): VbenFormSchema[] {
  const schema: VbenFormSchema[] = [
    {
      component: 'Input',
      fieldName: 'username',
      label: $t('system.user.username'),
    },
    {
      component: 'Input',
      fieldName: 'nickname',
      label: $t('system.user.realName'),
    },
    {
      component: 'Input',
      fieldName: 'phone',
      label: $t('system.user.phone'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: $t('common.enabled'), value: 1 },
          { label: $t('common.disabled'), value: 0 },
        ],
      },
      fieldName: 'status',
      label: $t('system.user.status'),
    },
    {
      component: 'RangePicker',
      componentProps: getDateTimeRangePickerProps(),
      fieldName: 'createTime',
      label: $t('system.user.createTime'),
    },
  ];

  if (options.canQueryRole) {
    schema.splice(2, 0, {
      component: 'Select',
      componentProps: () => ({
        allowClear: true,
        options: options.getRoleOptions?.() ?? [],
      }),
      fieldName: 'roleId',
      label: $t('system.user.role'),
    });
  }

  if (options.canQueryDept) {
    schema.splice(options.canQueryRole ? 3 : 2, 0, {
      component: 'Select',
      componentProps: () => ({
        allowClear: true,
        options: options.getDeptOptions?.() ?? [],
      }),
      fieldName: 'deptId',
      label: $t('system.user.dept'),
    });
  }

  return schema;
}

export function useFormSchema(
  getRoleOptions: () => Array<{ label: string; value: number | string }>,
  getDeptOptions: () => Array<{ label: string; value: number | string }>,
): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      componentProps: (values) => ({
        disabled: !!values.id,
      }),
      fieldName: 'username',
      formItemClass: 'col-span-2 md:col-span-1',
      label: $t('system.user.username'),
      rules: z
        .string()
        .min(2, $t('ui.formRules.minLength', [$t('system.user.username'), 2]))
        .max(20, $t('ui.formRules.maxLength', [$t('system.user.username'), 20])),
    },
    {
      component: 'Input',
      fieldName: 'nickname',
      formItemClass: 'col-span-2 md:col-span-1',
      label: $t('system.user.realName'),
      rules: 'required',
    },
    {
      component: 'InputPassword',
      dependencies: {
        rules: (values) => (!values.id ? 'required' : null),
        triggerFields: ['id'],
      },
      fieldName: 'password',
      formItemClass: 'col-span-2 md:col-span-1',
      label: $t('system.user.password'),
    },
    {
      component: 'InputPassword',
      dependencies: {
        rules: (values) =>
          values.password
            ? z
                .string()
                .min(1, $t('authentication.confirmPasswordTip'))
                .refine(
                  (value) => value === values.password,
                  $t('authentication.confirmPasswordTip'),
                )
            : null,
        triggerFields: ['password'],
      },
      fieldName: 'confirmPassword',
      formItemClass: 'col-span-2 md:col-span-1',
      label: $t('authentication.confirmPassword'),
    },
    {
      component: 'Input',
      fieldName: 'email',
      formItemClass: 'col-span-2 md:col-span-1',
      label: $t('system.user.email'),
      rules: z
        .union([z.literal(''), z.string().email($t('ui.formRules.invalidEmail'))])
        .optional(),
    },
    {
      component: 'Select',
      componentProps: () => ({
        allowClear: true,
        class: 'w-full',
        mode: 'multiple',
        options: getRoleOptions(),
      }),
      fieldName: 'roleIds',
      formItemClass: 'col-span-2 md:col-span-2',
      label: $t('system.user.role'),
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: () => ({
        allowClear: true,
        class: 'w-full',
        options: getDeptOptions(),
      }),
      fieldName: 'deptId',
      formItemClass: 'col-span-2 md:col-span-2',
      label: $t('system.user.dept'),
    },
    {
      component: 'Input',
      fieldName: 'phone',
      formItemClass: 'col-span-2 md:col-span-1',
      label: $t('system.user.phone'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: $t('common.enabled'), value: 1 },
          { label: $t('common.disabled'), value: 0 },
        ],
        optionType: 'button',
      },
      defaultValue: 1,
      fieldName: 'status',
      formItemClass: 'col-span-2 md:col-span-2',
      label: $t('system.user.status'),
    },
    {
      component: 'Textarea',
      componentProps: {
        class: 'w-full',
        maxLength: 100,
        rows: 3,
        showCount: true,
      },
      fieldName: 'remark',
      formItemClass: 'col-span-2 md:col-span-2',
      label: $t('system.user.remark'),
    },
  ];
}

export function useColumns<T = SystemUserApi.SystemUser>(
  onActionClick: OnActionClickFn<T>,
  onStatusChange?: (newStatus: any, row: T) => PromiseLike<boolean | undefined>,
): VxeTableGridOptions['columns'] {
  return [
    {
      fixed: 'left',
      type: 'checkbox',
      width: 56,
    },
    {
      field: 'id',
      sortable: true,
      title: $t('system.user.id'),
      width: 100,
    },
    {
      field: 'username',
      title: $t('system.user.username'),
      width: 160,
    },
    {
      field: 'nickname',
      formatter: ({ row }) => row.nickname || row.realName || '',
      title: $t('system.user.realName'),
      width: 160,
    },
    {
      field: 'roleNames',
      formatter: ({ row }) =>
        Array.isArray(row.roleNames)
          ? row.roleNames.join(', ')
          : (row.roleNames ?? ''),
      minWidth: 180,
      title: $t('system.user.role'),
    },
    {
      field: 'deptName',
      title: $t('system.user.dept'),
      width: 180,
    },
    {
      field: 'phone',
      title: $t('system.user.phone'),
      width: 150,
    },
    {
      cellRender: {
        attrs: { beforeChange: onStatusChange },
        name: onStatusChange ? 'CellSwitch' : 'CellTag',
      },
      field: 'status',
      title: $t('system.user.status'),
      width: 100,
    },
    {
      field: 'createTime',
      formatter: ({ row }) => formatDateTime(row.createTime),
      sortable: true,
      title: $t('system.user.createTime'),
      width: 180,
    },
    {
      field: 'updateTime',
      formatter: ({ row }) => formatDateTime(row.updateTime),
      sortable: true,
      title: $t('system.user.updateTime'),
      width: 180,
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          nameField: 'username',
          nameTitle: $t('system.user.name'),
          onClick: onActionClick,
        },
        name: 'CellOperation',
      },
      field: 'operation',
      fixed: 'right',
      title: $t('system.user.operation'),
      width: 130,
    },
  ];
}
