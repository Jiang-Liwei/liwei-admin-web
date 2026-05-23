<script lang="ts" setup>
import type { Recordable } from '@vben/types';

import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { SystemRoleApi } from '#/api';

import { computed, ref } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, Modal, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteRole, getRoleList, updateRoleStatus } from '#/api';
import { $t } from '#/locales';
import { withRangeTimeParams } from '#/utils/date-time-range';
import { withSortParams } from '#/utils/sort-params';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});
const selectedRows = ref<SystemRoleApi.SystemRole[]>([]);
const hasSelectedRows = computed(() => selectedRows.value.length > 0);

const [Grid, gridApi] = useVbenVxeGrid({
  gridEvents: {
    checkboxAll: syncSelectedRows,
    checkboxChange: syncSelectedRows,
  },
  formOptions: {
    schema: useGridFormSchema(),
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
          return await getRoleList(
            withSortParams(
              withRangeTimeParams({
                page: page.currentPage,
                pageSize: page.pageSize,
                ...formValues,
              }),
              currentSorts,
            ),
          );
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
  } as VxeTableGridOptions<SystemRoleApi.SystemRole>,
});

function onActionClick(e: OnActionClickParams<SystemRoleApi.SystemRole>) {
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
  row: SystemRoleApi.SystemRole,
) {
  const status: Recordable<string> = {
    0: $t('common.disabled'),
    1: $t('common.enabled'),
  };
  try {
    await confirm(
      `${$t('system.role.roleName')} ${row.name} -> ${status[newStatus.toString()]}`,
      $t('system.role.status'),
    );
    await updateRoleStatus(row.id, newStatus as 0 | 1);
    return true;
  } catch {
    return false;
  }
}

function onEdit(row: SystemRoleApi.SystemRole) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: SystemRoleApi.SystemRole) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteRole(row.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.name]),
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
    message.warning($t('system.role.batchDeleteEmpty'));
    return;
  }

  const targetRows = [...selectedRows.value];
  try {
    await confirm(
      $t('system.role.batchDeleteConfirm', [targetRows.length]),
      $t('ui.actionTitle.delete', [$t('system.role.name')]),
    );
  } catch {
    return;
  }

  const hideLoading = message.loading({
    content: $t('system.role.batchDeleteLoading', [targetRows.length]),
    duration: 0,
    key: 'action_process_msg',
  });
  try {
    await deleteRole(targetRows.map((row) => row.id));
    message.success({
      content: $t('system.role.batchDeleteSuccess', [targetRows.length]),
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
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <Grid :table-title="$t('system.role.list')">
      <template #toolbar-tools>
        <Button
          class="mr-2"
          danger
          :disabled="!hasSelectedRows"
          @click="onBatchDelete"
        >
          {{ $t('system.role.batchDelete') }}
          <template v-if="hasSelectedRows">
            ({{ selectedRows.length }})
          </template>
        </Button>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          {{ $t('ui.actionTitle.create', [$t('system.role.name')]) }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
