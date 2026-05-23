<script lang="ts" setup>
import type { Recordable } from '@vben/types';

import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { SystemDeptApi } from '#/api/system/dept';
import type { SystemRoleApi } from '#/api/system/role';
import type { SystemUserApi } from '#/api/system/user';

import { computed, onMounted, ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getDeptList } from '#/api/system/dept';
import { getRoleList } from '#/api/system/role';
import {
  deleteUser,
  getUserDetail,
  getUserList,
  updateUserStatus,
} from '#/api/system/user';
import { $t } from '#/locales';
import { withRangeTimeParams } from '#/utils/date-time-range';
import { withSortParams } from '#/utils/sort-params';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

type SelectOption = { label: string; value: number | string };

const { hasAccessByCodes } = useAccess();
const canQueryRole = hasAccessByCodes(['System:Role:View']);
const canQueryDept = hasAccessByCodes(['System:Dept:View']);
const roleFilterOptions = ref<SelectOption[]>([]);
const deptFilterOptions = ref<SelectOption[]>([]);
const selectedRows = ref<SystemUserApi.SystemUser[]>([]);
const hasSelectedRows = computed(() => selectedRows.value.length > 0);

function normalizeSimpleList<T = Record<string, any>>(raw: any): T[] {
  if (Array.isArray(raw)) {
    return raw as T[];
  }
  if (Array.isArray(raw?.options)) {
    return raw.options as T[];
  }
  if (Array.isArray(raw?.items)) {
    return raw.items as T[];
  }
  return [];
}

async function loadFilterOptions() {
  const [roleResp, deptResp] = await Promise.all([
    canQueryRole ? getRoleList({ simple: true }) : Promise.resolve([]),
    canQueryDept ? getDeptList({ simple: true }) : Promise.resolve([]),
  ]);

  roleFilterOptions.value = normalizeSimpleList<SystemRoleApi.SystemRole>(
    roleResp,
  )
    .map((item) => ({
      label: item.name,
      value: item.id,
    }))
    .filter((item) => !!item.label);

  deptFilterOptions.value = normalizeSimpleList<SystemDeptApi.SystemDept>(
    deptResp,
  )
    .map((item) => ({
      label: item.name,
      value: item.id,
    }))
    .filter((item) => !!item.label);
}

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid({
  gridEvents: {
    checkboxAll: syncSelectedRows,
    checkboxChange: syncSelectedRows,
  },
  formOptions: {
    schema: useGridFormSchema({
      canQueryDept,
      canQueryRole,
      getDeptOptions: () => deptFilterOptions.value,
      getRoleOptions: () => roleFilterOptions.value,
    }),
    submitOnChange: true,
  },
  gridOptions: {
    checkboxConfig: {
      highlight: true,
    },
    columns: useColumns(onActionClick, onStatusChange),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page, sorts }, formValues) => {
          const currentSorts =
            sorts?.length ? sorts : (gridApi.grid?.getSortColumns?.() ?? []);
          const params = withSortParams(
            withRangeTimeParams({
              page: page.currentPage,
              pageSize: page.pageSize,
              ...formValues,
            } as Record<string, any>),
            currentSorts,
          );
          return await getUserList(params);
        },
      },
      sort: true,
    },
    sortConfig: {
      multiple: false,
      remote: true,
    },
    rowConfig: {
      keyField: 'id',
    },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions<SystemUserApi.SystemUser>,
});

function onActionClick(e: OnActionClickParams<SystemUserApi.SystemUser>) {
  switch (e.code) {
    case 'delete': {
      onDelete(e.row);
      break;
    }
    case 'edit': {
      onEdit(e.row);
      break;
    }
  }
}

function confirm(content: string, title: string) {
  return new Promise((resolve, reject) => {
    Modal.confirm({
      content,
      onCancel() {
        reject(new Error('cancelled'));
      },
      onOk() {
        resolve(true);
      },
      title,
    });
  });
}

async function onStatusChange(
  newStatus: number,
  row: SystemUserApi.SystemUser,
) {
  const status: Recordable<string> = {
    0: $t('common.disabled'),
    1: $t('common.enabled'),
  };
  try {
    await confirm(
      `${$t('system.user.username')} ${row.username} -> ${status[newStatus.toString()]}`,
      $t('system.user.status'),
    );
    await updateUserStatus(row.id, newStatus as 0 | 1);
    return true;
  } catch {
    return false;
  }
}

async function onEdit(row: SystemUserApi.SystemUser) {
  const hideLoading = message.loading({
    content: 'Loading...',
    duration: 0,
    key: 'action_process_msg',
  });
  try {
    const detail = await getUserDetail(row.id);
    formDrawerApi
      .setData({
        ...row,
        ...detail,
      })
      .open();
    hideLoading();
  } catch {
    hideLoading();
  }
}

function onDelete(row: SystemUserApi.SystemUser) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.username]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteUser(row.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.username]),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .catch(() => {
      hideLoading();
    });
}

function syncSelectedRows() {
  selectedRows.value = gridApi.grid?.getCheckboxRecords?.() ?? [];
}

async function onBatchDelete() {
  syncSelectedRows();
  if (!hasSelectedRows.value) {
    message.warning($t('system.user.batchDeleteEmpty'));
    return;
  }

  const targetRows = [...selectedRows.value];
  try {
    await confirm(
      $t('system.user.batchDeleteConfirm', [targetRows.length]),
      $t('ui.actionTitle.delete', [$t('system.user.name')]),
    );
  } catch {
    return;
  }

  const hideLoading = message.loading({
    content: $t('system.user.batchDeleteLoading', [targetRows.length]),
    duration: 0,
    key: 'action_process_msg',
  });
  try {
    await deleteUser(targetRows.map((row) => row.id));
    message.success({
      content: $t('system.user.batchDeleteSuccess', [targetRows.length]),
      key: 'action_process_msg',
    });
    await gridApi.grid?.clearCheckboxRow?.();
    selectedRows.value = [];
    onRefresh();
  } finally {
    hideLoading();
  }
}

function onRefresh() {
  selectedRows.value = [];
  gridApi.query();
}

function onCreate() {
  formDrawerApi.setData({}).open();
}

onMounted(() => {
  loadFilterOptions().catch(() => {
    roleFilterOptions.value = [];
    deptFilterOptions.value = [];
  });
});
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <Grid :table-title="$t('system.user.list')">
      <template #toolbar-tools>
        <Button
          class="mr-2"
          danger
          :disabled="!hasSelectedRows"
          @click="onBatchDelete"
        >
          {{ $t('system.user.batchDelete') }}
          <template v-if="hasSelectedRows">
            ({{ selectedRows.length }})
          </template>
        </Button>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          {{ $t('ui.actionTitle.create', [$t('system.user.name')]) }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
